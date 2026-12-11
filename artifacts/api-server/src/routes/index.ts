import { Router, type IRouter } from "express";
import cookieParser from "cookie-parser";
import healthRouter from "./health";
import authRouter from "./auth";
import workspaceRouter from "./workspace";
import { clientErrorsRouter, monitoringAdminRouter } from "./monitoring";
import emailSettingsRouter from "./emailSettings";
import paymentMethodsRouter from "./paymentMethods";
import grantPlansRouter, { publicIndustriesRouter } from "./grantPlans";
import tiersRouter from "./tiers";
import paymentCardsRouter from "./paymentCards";
import brandingRouter, { publicBrandingRouter } from "./branding";
import mailRouter, { publicMailRouter } from "./mail";
import { authenticate, requireAdmin, requireApplicant } from "../lib/auth";
import { perIp, perUserUploads, perUserWrites } from "../lib/rateLimit";

const router: IRouter = Router();

router.use(healthRouter);
router.use(perIp);
router.use(clientErrorsRouter);
router.use(publicIndustriesRouter);
router.use(publicBrandingRouter);
router.use(publicMailRouter);
// Everything below needs a signed-in caller (crash reports above may come from the sign-in page); each workspace then checks the role.
router.use(cookieParser(), authenticate);
// The email-template preview is a POST only because it carries the draft; it changes nothing, so it isn't counted as a write.
const readOnlyPost = (req: { method: string; path: string }) => req.method === "POST" && /^\/admin\/settings\/email-templates\/[^/]+\/preview$/.test(req.path);
router.use((req, res, next) => (req.method === "GET" || req.method === "HEAD" || readOnlyPost(req) ? next() : perUserWrites(req, res, next)));
router.use((req, res, next) => (req.is("multipart/form-data") ? perUserUploads(req, res, next) : next()));
router.use(authRouter);
router.use("/applicant", requireApplicant);
router.use("/admin", requireAdmin);
router.use(monitoringAdminRouter);
router.use(emailSettingsRouter);
router.use(paymentMethodsRouter);
router.use(grantPlansRouter);
router.use(tiersRouter);
router.use(paymentCardsRouter);
router.use(brandingRouter);
router.use(mailRouter);
router.use(workspaceRouter);

export default router;
