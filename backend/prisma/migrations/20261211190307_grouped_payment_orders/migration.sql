CREATE TABLE "_GroupedPaymentOrders" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_GroupedPaymentOrders_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE INDEX "_GroupedPaymentOrders_B_index" ON "_GroupedPaymentOrders"("B");

ALTER TABLE "_GroupedPaymentOrders"
ADD CONSTRAINT "_GroupedPaymentOrders_A_fkey"
FOREIGN KEY ("A") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_GroupedPaymentOrders"
ADD CONSTRAINT "_GroupedPaymentOrders_B_fkey"
FOREIGN KEY ("B") REFERENCES "PaymentTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
