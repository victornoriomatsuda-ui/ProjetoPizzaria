import { Router } from "express";
import { CreateUserController } from "./controllers/user/createUserController";
import { validateSchema } from "./middlewares/validateSchema";
import { authUserSchema, createUserSchema } from "./schemas/userSchema";
import { AuthUserController } from "./controllers/user/authUserController";
import { DetailUserControler } from "./controllers/user/DetailUserController";
import { isAuthenticated } from "./middlewares/isAuthenticated";
import { CreateCategoryController } from "./controllers/category/CreateCategoryCointroller";
import { isAdmin } from "./middlewares/isAdmin";
import { createCategorySchema } from "./schemas/categorySchema";
import { ListCategoryController } from "./controllers/category/ListCategoryController";
import { CreateProductController } from "./controllers/product/CreateProductController";
import multer from "multer";
import uploadConfig from './config/multer'
import { CreateProductSchema, ListProductsByCategorySchema, ListProductsSchema } from "./schemas/productSchema";
import { ListProductsController } from "./controllers/product/ListProductsController";
import { DeleteProductController } from "./controllers/product/DeleteProductController";
import { ListProductsByCategoryController } from "./controllers/product/ListProductsByCategoryController";
import { CreateOrderController } from "./controllers/order/CreateOrderController";
import { addItemSchema, CreateOrderSchema, createCheckoutSchema, removeItemSchema, sendOrderSchema } from "./schemas/orderSchema";
import { ListOrdersController } from "./controllers/order/ListOrdersController";
import { AddItemController } from "./controllers/order/AddItemController";
import { RemoveItemController } from "./controllers/order/RemoveItemController";
import { DetailOrderController } from "./controllers/order/DetailOrderController";
import { SendOrderController } from "./controllers/order/SendOrderController";
import { FinishOrderController } from "./controllers/order/FinishOrderController";
import { DeleteOrderController } from "./controllers/order/DeleteOrderController";
import { CreateCheckoutController } from "./controllers/order/CreateCheckoutController";
import { MercadoPagoWebhookController } from "./controllers/payment/MercadoPagoWebhookController";
import { ChatController } from "./controllers/chat/ChatController";
import { authorizeChat } from "./middlewares/authorizeChat";
import {
    chatHistoryRequestSchema,
    chatMessageRequestSchema,
    chatReadRequestSchema,
} from "./schemas/chatSchema";
import { createCustomerSchema, getCustomerSchema } from "./schemas/createCustomerSchema";
import { CreateCustomerController } from "./controllers/customer/CreateCustomerController";
import { ListCustomerController } from "./controllers/customer/ListCustomerController";

const router = Router();
const upload = multer(uploadConfig);

router.post("/users", validateSchema(createUserSchema), new CreateUserController().handle);

router.post('/session', validateSchema(authUserSchema), new AuthUserController().handle);

router.get('/me',isAuthenticated, new DetailUserControler().handle);

router.get("/category", isAuthenticated, new ListCategoryController().handle);

router.get("/category/product", isAuthenticated, validateSchema(ListProductsByCategorySchema), new ListProductsByCategoryController().handle);

router.post("/category", isAuthenticated, isAdmin, validateSchema(createCategorySchema), new CreateCategoryController().handle);

router.post("/product", isAuthenticated, isAdmin, upload.single('file'),validateSchema(CreateProductSchema), new CreateProductController().handle);

router.get("/products", isAuthenticated, validateSchema(ListProductsSchema), new ListProductsController().handle);

router.delete("/product", isAuthenticated, isAdmin, new DeleteProductController().handle);

router.post("/order", isAuthenticated, validateSchema(CreateOrderSchema), new CreateOrderController().handle);

router.delete("/order", isAuthenticated, new DeleteOrderController().handle);

router.get("/orders", isAuthenticated, new ListOrdersController().handle);

router.get("/order/detail", isAuthenticated, new DetailOrderController().handle);

router.post("/order/add", isAuthenticated,validateSchema(addItemSchema), new AddItemController().handle);

router.delete("/order/remove", isAuthenticated, validateSchema(removeItemSchema), new RemoveItemController().handle);

router.put("/order/send", isAuthenticated, validateSchema(sendOrderSchema), new SendOrderController().handle);

router.put("/order/finish", isAuthenticated, validateSchema(sendOrderSchema), new FinishOrderController().handle);

router.post("/order/checkout", isAuthenticated, validateSchema(createCheckoutSchema), new CreateCheckoutController().handle);

router.post("/webhooks/mercadopago", new MercadoPagoWebhookController().handle);

router.post("/customer", isAuthenticated, validateSchema(createCustomerSchema), new CreateCustomerController().handle);

router.get("/customer", isAuthenticated, validateSchema(getCustomerSchema), new ListCustomerController().handle);


const chatController = new ChatController();

router.get(
    "/chat/messages",
    isAuthenticated,
    authorizeChat,
    validateSchema(chatHistoryRequestSchema),
    chatController.listMessages.bind(chatController),
);

router.post(
    "/chat/messages",
    isAuthenticated,
    authorizeChat,
    validateSchema(chatMessageRequestSchema),
    chatController.createMessage.bind(chatController),
);

router.post(
    "/chat/read",
    isAuthenticated,
    authorizeChat,
    validateSchema(chatReadRequestSchema),
    chatController.markRead.bind(chatController),
);

router.get(
    "/chat/unread",
    isAuthenticated,
    authorizeChat,
    chatController.unreadCount.bind(chatController),
);



export { router };