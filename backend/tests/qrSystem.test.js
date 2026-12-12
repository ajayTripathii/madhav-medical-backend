import { before, after, describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import request from "supertest";

import { createApp } from "../src/app.js";
import Admin from "../src/models/Admin.js";
import QRCode from "../src/models/QRCode.js";
import ScanLog from "../src/models/ScanLog.js";

let app;
let agent;
let createdQrId;
let createdSlug;
let usingInMemoryStub = false;

function installInMemoryMongooseStub() {
  usingInMemoryStub = true;
  const admins = [];
  const qrs = [];
  const logs = [];

  const toDoc = (obj) => {
    Object.defineProperties(obj, {
      comparePassword: {
        value: (plain) => bcrypt.compare(plain, obj.passwordHash),
        configurable: true
      },
      save: {
        value: async () => {
          obj.updatedAt = new Date();
          return obj;
        },
        configurable: true
      },
      lean: {
        value: () => ({ ...obj }),
        configurable: true
      }
    });
    return obj;
  };

  const makeQuery = (result) => ({
    select() { return this; },
    sort() { return this; },
    limit() { return this; },
    populate() { return this; },
    lean() { return Promise.resolve(Array.isArray(result) ? result.map((r) => ({ ...r })) : result ? { ...result } : null); },
    then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); }
  });

  Admin.findOne = (filter) => {
    const found = admins.find((a) => (!filter.email || a.email === filter.email));
    return makeQuery(found ? toDoc(found, admins) : null);
  };
  Admin.findById = (id) => {
    const found = admins.find((a) => String(a._id) === String(id));
    return makeQuery(found ? toDoc(found, admins) : null);
  };
  Admin.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() };
    admins.push(rec);
    return toDoc(rec, admins);
  };

  QRCode.exists = async (filter) => qrs.some((q) => Object.entries(filter).every(([k, v]) => q[k] === v));
  QRCode.create = async (data) => {
    const rec = { scanCount: 0, lastScannedAt: null, ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() };
    qrs.push(rec);
    return toDoc(rec, qrs);
  };
  QRCode.find = (filter = {}) => {
    const list = qrs.filter((q) => (filter.isActive === undefined || q.isActive === filter.isActive));
    return makeQuery(list.map((q) => toDoc(q, qrs)));
  };
  QRCode.findById = (id) => {
    const found = qrs.find((q) => String(q._id) === String(id));
    return makeQuery(found ? toDoc(found, qrs) : null);
  };
  QRCode.findOne = (filter) => {
    const found = qrs.find((q) => Object.entries(filter).every(([k, v]) => q[k] === v));
    return makeQuery(found ? toDoc(found, qrs) : null);
  };
  QRCode.findByIdAndDelete = async (id) => {
    const idx = qrs.findIndex((q) => String(q._id) === String(id));
    if (idx === -1) return null;
    return qrs.splice(idx, 1)[0];
  };
  QRCode.updateOne = async (filter, update) => {
    const found = qrs.find((q) => String(q._id) === String(filter._id));
    if (!found) return { modifiedCount: 0 };
    if (update.$inc?.scanCount) found.scanCount += update.$inc.scanCount;
    if (update.$set?.lastScannedAt) found.lastScannedAt = update.$set.lastScannedAt;
    return { modifiedCount: 1 };
  };
  QRCode.countDocuments = async (filter = {}) =>
    qrs.filter((q) => filter.isActive === undefined || q.isActive === filter.isActive).length;
  QRCode.aggregate = async () => [{ _id: null, total: qrs.reduce((s, q) => s + (q.scanCount || 0), 0) }];

  ScanLog.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId() };
    logs.push(rec);
    return rec;
  };
  ScanLog.deleteMany = async (filter) => {
    for (let i = logs.length - 1; i >= 0; i -= 1) {
      if (String(logs[i].qrCode) === String(filter.qrCode)) logs.splice(i, 1);
    }
  };
  ScanLog.find = (filter = {}) => {
    const list = logs.filter((l) => !filter.qrCode || String(l.qrCode) === String(filter.qrCode));
    return makeQuery(list);
  };
  ScanLog.aggregate = async (pipeline) => {
    const matchStage = pipeline.find((s) => s.$match)?.$match || {};
    const groupId = pipeline.find((s) => s.$group)?.$group?._id;
    const filtered = logs.filter((l) => !matchStage.qrCode || String(l.qrCode) === String(matchStage.qrCode));

    if (groupId === "$deviceCategory") {
      const counts = {};
      for (const l of filtered) counts[l.deviceCategory] = (counts[l.deviceCategory] || 0) + 1;
      return Object.entries(counts).map(([k, count]) => ({ _id: k, count }));
    }
    if (groupId === "$browserCategory") {
      const counts = {};
      for (const l of filtered) counts[l.browserCategory] = (counts[l.browserCategory] || 0) + 1;
      return Object.entries(counts).map(([k, count]) => ({ _id: k, count }));
    }
    return [];
  };
}

before(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test_super_secret_key_for_qr_system_verification_2026";
  process.env.PUBLIC_BASE_URL = "https://api.madhavmedical.in";
  process.env.ALLOWED_REDIRECT_DOMAINS = "madhavmedical.in,www.madhavmedical.in";
  process.env.CORS_ORIGINS = "https://madhavmedical.in";

  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
  } else {
    installInMemoryMongooseStub();
  }

  const passwordHash = await bcrypt.hash("AdminPass123!", 10);
  await Admin.create({
    name: "Test Admin",
    email: "admin@madhavmedical.in",
    passwordHash,
    role: "superadmin",
    isActive: true
  });

  app = createApp();
  agent = request.agent(app);
});

after(async () => {
  if (!usingInMemoryStub) {
    await mongoose.disconnect();
  }
});

describe("Dynamic QR Code Management System", () => {
  it("1a. Root GET / returns service identity", async () => {
    const res = await agent.get("/");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, "Madhav Medical QR Backend is running");
    assert.equal(res.body.status, "active");
  });

  it("1b. Health check endpoint reports status and database field", async () => {
    const res = await agent.get("/health");
    // In test mode without a real DB the stub means mongoose readyState may not be 1,
    // so we accept both 200 and 503 but always expect a JSON body with the shape we defined.
    assert.ok([200, 503].includes(res.status));
    assert.ok(["ok", "degraded"].includes(res.body.status));
    assert.ok(typeof res.body.database === "string");
    assert.equal(res.body.service, "madhav-medical-qr-backend");
  });

  it("2. Rejects unauthenticated access to QR management APIs", async () => {
    const res = await request(app).get("/api/qr");
    assert.equal(res.status, 401);
  });

  it("3. Logs in admin with valid credentials and verifies /api/auth/me", async () => {
    const loginRes = await agent.post("/api/auth/login").send({
      email: "admin@madhavmedical.in",
      password: "AdminPass123!"
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.ok(loginRes.body.token);

    const meRes = await agent.get("/api/auth/me");
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.admin.email, "admin@madhavmedical.in");
  });

  it("4. Prevents open-redirect vulnerabilities by rejecting unapproved domains", async () => {
    const res = await agent.post("/api/qr").send({
      name: "Malicious Redirect",
      destinationUrl: "https://evil-phishing-site.com/steal"
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it("5. Generates a unique dynamic QR code with permanent backend redirect URL", async () => {
    const res = await agent.post("/api/qr").send({
      name: "Counter Weekly Stock QR",
      slug: "weekly-stock-counter",
      destinationUrl: "https://madhavmedical.in/weekly-stock"
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.qrId, /^QR-[A-F0-9]{8}$/);
    assert.equal(res.body.data.slug, "weekly-stock-counter");
    assert.equal(res.body.data.permanentUrl, "https://api.madhavmedical.in/qr/weekly-stock-counter");
    assert.ok(res.body.data.previewDataUrl.startsWith("data:image/png;base64,"));

    createdQrId = res.body.data.id;
    createdSlug = res.body.data.slug;
  });

  it("6. Downloads QR code in PNG and SVG formats", async () => {
    const pngRes = await agent.get(`/api/qr/${createdQrId}/download?format=png`);
    assert.equal(pngRes.status, 200);
    assert.match(pngRes.headers["content-type"], /image\/png/);
    assert.ok(pngRes.body.length > 100);

    const svgRes = await agent.get(`/api/qr/${createdQrId}/download?format=svg`);
    assert.equal(svgRes.status, 200);
    assert.match(svgRes.headers["content-type"], /image\/svg\+xml/);
    const svgBody = svgRes.text || svgRes.body?.toString("utf8") || "";
    assert.match(svgBody, /<svg/);
  });

  it("7. Redirects GET /qr/:slug with 302 to initial destination and records scan analytics", async () => {
    const res = await request(app)
      .get(`/qr/${createdSlug}`)
      .set("User-Agent", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1");

    assert.equal(res.status, 302);
    assert.equal(res.headers.location, "https://madhavmedical.in/weekly-stock");

    const analyticsRes = await agent.get(`/api/analytics/qr/${createdQrId}`);
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsRes.body.data.qr.scanCount, 1);
    assert.equal(analyticsRes.body.data.deviceStats[0].category, "Mobile");
  });

  it("8. Updates destination URL without changing QR slug and immediately redirects to new URL", async () => {
    const updateRes = await agent.put(`/api/qr/${createdQrId}`).send({
      destinationUrl: "https://www.madhavmedical.in/contact"
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.slug, createdSlug);

    const redirectRes = await request(app).get(`/qr/${createdSlug}`);
    assert.equal(redirectRes.status, 302);
    assert.equal(redirectRes.headers.location, "https://www.madhavmedical.in/contact");

    const overviewRes = await agent.get("/api/analytics/overview");
    assert.equal(overviewRes.status, 200);
    assert.equal(overviewRes.body.data.summary.totalScans, 2);
  });

  it("9. Deactivates QR code and returns branded 410 page on scan", async () => {
    const toggleRes = await agent.patch(`/api/qr/${createdQrId}/status`).send({ isActive: false });
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.isActive, false);

    const scanRes = await request(app).get(`/qr/${createdSlug}`);
    assert.equal(scanRes.status, 410);
    assert.match(scanRes.text, /QR Code Inactive/);
  });

  it("10. Deletes QR code and logs out admin", async () => {
    const delRes = await agent.delete(`/api/qr/${createdQrId}`);
    assert.equal(delRes.status, 200);

    const scanRes = await request(app).get(`/qr/${createdSlug}`);
    assert.equal(scanRes.status, 404);

    const logoutRes = await agent.post("/api/auth/logout");
    assert.equal(logoutRes.status, 200);
  });

  // --- Regression tests ---

  it("R1. Unknown QR slug returns 404 branded page (not found)", async () => {
    const res = await request(app).get("/qr/does-not-exist-ever");
    assert.equal(res.status, 404);
    assert.match(res.text, /QR Code Not Found/);
  });

  it("R2. Malformed slug (invalid characters) returns 404", async () => {
    const res = await request(app).get("/qr/../../etc/passwd");
    assert.ok([404, 400].includes(res.status));
  });

  it("R3. URL validator rejects http:// destinations in production mode", async () => {
    const savedEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("http://madhavmedical.in/page");
    assert.equal(result.valid, false);
    assert.match(result.error, /HTTPS/);
    process.env.NODE_ENV = savedEnv;
  });

  it("R4. URL validator rejects javascript: protocol", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("javascript:alert(1)");
    assert.equal(result.valid, false);
  });

  it("R5. URL validator rejects URLs with embedded credentials", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("https://user:pass@madhavmedical.in/page");
    assert.equal(result.valid, false);
    assert.match(result.error, /credentials/);
  });

  it("R6. URL validator accepts valid allowed-domain HTTPS URL", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("https://madhavmedical.in/weekly-stock");
    assert.equal(result.valid, true);
    assert.equal(result.url, "https://madhavmedical.in/weekly-stock");
  });

  it("R7. URL validator accepts subdomain of allowed domain", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("https://www.madhavmedical.in/contact");
    assert.equal(result.valid, true);
  });

  it("R8. URL validator rejects empty string", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("");
    assert.equal(result.valid, false);
  });

  it("R9. URL validator rejects relative URL", async () => {
    const { validateDestinationUrl } = await import("../src/utils/urlValidator.js");
    const result = validateDestinationUrl("/weekly-stock");
    assert.equal(result.valid, false);
  });

  it("R10. Wrong admin password returns 401", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "admin@madhavmedical.in",
      password: "WrongPassword!"
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });
});


// --- Login flow regression tests ---

describe("Admin login flow regressions", () => {
  it("LR1. Successful login returns 200, token, admin payload and sets auth cookie", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "admin@madhavmedical.in",
      password: "AdminPass123!"
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.admin.email, "admin@madhavmedical.in");
    assert.ok(res.headers["set-cookie"]?.some((c) => c.includes("madhav_admin_token")));
  });

  it("LR2. Invalid password returns 401 with generic message (no leak)", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "admin@madhavmedical.in",
      password: "definitely-not-the-password"
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Invalid email or password.");
  });

  it("LR3. Missing admin account returns 401 (not 500)", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "no-such-admin@madhavmedical.in",
      password: "whatever-password"
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Invalid email or password.");
  });

  it("LR4. Missing fields return 400", async () => {
    const noEmail = await request(app).post("/api/auth/login").send({ password: "x" });
    assert.equal(noEmail.status, 400);
    const noPassword = await request(app).post("/api/auth/login").send({ email: "admin@madhavmedical.in" });
    assert.equal(noPassword.status, 400);
  });

  it("LR5. Database failure during login returns clean 500 JSON, never crashes or leaks", async () => {
    const originalFindOne = Admin.findOne;
    Admin.findOne = () => ({
      select() {
        return Promise.reject(new Error("Simulated MongoDB outage"));
      }
    });
    try {
      const res = await request(app).post("/api/auth/login").send({
        email: "admin@madhavmedical.in",
        password: "AdminPass123!"
      });
      assert.equal(res.status, 500);
      assert.equal(res.body.success, false);
      assert.ok(res.body.message);
      assert.ok(!JSON.stringify(res.body).includes("MongoDB"));
    } finally {
      Admin.findOne = originalFindOne;
    }
  });

  it("LR6. Login response never echoes the password or the JWT secret", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "admin@madhavmedical.in",
      password: "AdminPass123!"
    });
    const body = JSON.stringify(res.body);
    assert.ok(!body.includes("AdminPass123!"));
    assert.ok(!body.includes(process.env.JWT_SECRET || "test_super_secret"));
  });
});
