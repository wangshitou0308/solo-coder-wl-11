import { Router } from "express";
import { AuthController } from "../controllers/AuthController.js";
import { MemberController } from "../controllers/MemberController.js";
import { BodyTestController } from "../controllers/BodyTestController.js";
import { MembershipCardController } from "../controllers/MembershipCardController.js";
import { CheckInController } from "../controllers/CheckInController.js";
import { TrainerController } from "../controllers/TrainerController.js";
import { PTBookingController } from "../controllers/PTBookingController.js";
import { GroupClassController } from "../controllers/GroupClassController.js";
import { NotificationController } from "../controllers/NotificationController.js";
import { FinanceController } from "../controllers/FinanceController.js";
import { InventoryController } from "../controllers/InventoryController.js";
import { SettingsController } from "../controllers/SettingsController.js";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";

const router = Router();

router.post("/auth/login", AuthController.login);
router.post("/auth/register", AuthController.register);
router.get("/auth/profile", authMiddleware, AuthController.profile);

router.get("/members", authMiddleware, MemberController.list);
router.get("/members/:id", authMiddleware, MemberController.getById);
router.post("/members", authMiddleware, roleMiddleware("admin", "consultant"), MemberController.create);
router.put("/members/:id", authMiddleware, roleMiddleware("admin", "consultant"), MemberController.update);
router.delete("/members/:id", authMiddleware, roleMiddleware("admin"), MemberController.delete);

router.post("/body-tests", authMiddleware, roleMiddleware("admin", "trainer"), BodyTestController.create);
router.get("/body-tests/member/:memberId", authMiddleware, BodyTestController.getByMember);
router.get("/body-tests/trend/:memberId", authMiddleware, BodyTestController.getTrend);
router.delete("/body-tests/:id", authMiddleware, roleMiddleware("admin"), BodyTestController.delete);

router.get("/card-types", authMiddleware, MembershipCardController.listCardTypes);
router.post("/card-types", authMiddleware, roleMiddleware("admin", "consultant"), MembershipCardController.createCardType);
router.put("/card-types/:id", authMiddleware, roleMiddleware("admin"), MembershipCardController.updateCardType);
router.delete("/card-types/:id", authMiddleware, roleMiddleware("admin"), MembershipCardController.deleteCardType);
router.post("/membership-cards/purchase", authMiddleware, roleMiddleware("admin", "consultant"), MembershipCardController.purchase);
router.post("/membership-cards/:id/renew", authMiddleware, roleMiddleware("admin", "consultant"), MembershipCardController.renew);
router.post("/membership-cards/:id/freeze", authMiddleware, roleMiddleware("admin", "consultant"), MembershipCardController.freeze);
router.post("/membership-cards/:id/unfreeze", authMiddleware, roleMiddleware("admin", "consultant"), MembershipCardController.unfreeze);
router.get("/membership-cards/member/:memberId", authMiddleware, MembershipCardController.getByMember);
router.get("/membership-cards/member/:memberId/active", authMiddleware, MembershipCardController.getActiveCards);

router.get("/check-ins/lookup", authMiddleware, CheckInController.lookupMember);
router.post("/check-ins", authMiddleware, CheckInController.checkIn);
router.get("/check-ins/today", authMiddleware, roleMiddleware("admin", "consultant", "trainer"), CheckInController.findToday);
router.get("/check-ins/member/:memberId", authMiddleware, CheckInController.findByMember);
router.get("/check-ins/today-stats", authMiddleware, CheckInController.getTodayStats);

router.get("/trainers", authMiddleware, TrainerController.list);
router.get("/trainers/:id", authMiddleware, TrainerController.getById);
router.post("/trainers/schedules", authMiddleware, roleMiddleware("admin", "trainer"), TrainerController.createSchedule);
router.put("/trainers/schedules/:scheduleId", authMiddleware, roleMiddleware("admin", "trainer"), TrainerController.updateSchedule);
router.delete("/trainers/schedules/:scheduleId", authMiddleware, roleMiddleware("admin"), TrainerController.deleteSchedule);
router.get("/trainers/:trainerId/available-slots/:date", authMiddleware, TrainerController.getAvailableSlots);
router.get("/trainers/:trainerId/schedules", authMiddleware, TrainerController.getSchedules);

router.post("/pt-bookings", authMiddleware, PTBookingController.book);
router.get("/pt-bookings/member/:memberId", authMiddleware, PTBookingController.findByMember);
router.get("/pt-bookings/trainer/:trainerId", authMiddleware, PTBookingController.findByTrainer);
router.put("/pt-bookings/:id/complete", authMiddleware, roleMiddleware("admin", "trainer"), PTBookingController.complete);
router.put("/pt-bookings/:id/cancel", authMiddleware, PTBookingController.cancel);

router.get("/group-classes", authMiddleware, GroupClassController.list);
router.post("/group-classes", authMiddleware, roleMiddleware("admin", "trainer"), GroupClassController.create);
router.put("/group-classes/:id", authMiddleware, roleMiddleware("admin", "trainer"), GroupClassController.update);
router.delete("/group-classes/:id", authMiddleware, roleMiddleware("admin"), GroupClassController.delete);
router.post("/group-classes/book", authMiddleware, GroupClassController.book);
router.post("/group-classes/cancel", authMiddleware, GroupClassController.cancelBooking);
router.get("/group-classes/:classId/waitlist", authMiddleware, GroupClassController.getWaitlist);
router.post("/group-classes/send-reminders", authMiddleware, roleMiddleware("admin"), GroupClassController.sendReminders);

router.get("/notifications", authMiddleware, NotificationController.list);
router.post("/notifications", authMiddleware, roleMiddleware("admin"), NotificationController.send);
router.put("/notifications/:id/read", authMiddleware, NotificationController.markAsRead);
router.put("/notifications/read-all", authMiddleware, NotificationController.markAllAsRead);
router.get("/notifications/unread-count", authMiddleware, NotificationController.getUnreadCount);

router.get("/finance/revenue", authMiddleware, roleMiddleware("admin", "consultant"), FinanceController.getRevenueSummary);
router.get("/finance/trainer-ranking", authMiddleware, roleMiddleware("admin"), FinanceController.getTrainerRanking);

router.get("/inventory/products", authMiddleware, InventoryController.listProducts);
router.post("/inventory/products", authMiddleware, roleMiddleware("admin"), InventoryController.createProduct);
router.put("/inventory/products/:id", authMiddleware, roleMiddleware("admin"), InventoryController.updateProduct);
router.delete("/inventory/products/:id", authMiddleware, roleMiddleware("admin"), InventoryController.deleteProduct);
router.post("/inventory/stock-in", authMiddleware, roleMiddleware("admin"), InventoryController.stockIn);
router.post("/inventory/stock-out", authMiddleware, roleMiddleware("admin"), InventoryController.stockOut);
router.get("/inventory/stock-records/:productId", authMiddleware, InventoryController.getStockRecords);
router.get("/inventory/low-stock", authMiddleware, InventoryController.getLowStockProducts);

router.get("/settings/roles", authMiddleware, roleMiddleware("admin"), SettingsController.getRoles);
router.put("/settings/roles", authMiddleware, roleMiddleware("admin"), SettingsController.updateRole);
router.get("/settings/system-config", authMiddleware, roleMiddleware("admin"), SettingsController.getSystemConfig);
router.put("/settings/system-config", authMiddleware, roleMiddleware("admin"), SettingsController.updateSystemConfig);

export default router;
