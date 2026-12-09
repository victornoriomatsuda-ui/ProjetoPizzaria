ALTER TYPE "PaymentMethod" ADD VALUE 'CHECKOUT';

ALTER TABLE "PaymentTransaction"
ADD COLUMN "providerPreferenceId" TEXT,
ADD COLUMN "checkoutUrl" TEXT;

CREATE UNIQUE INDEX "PaymentTransaction_providerPreferenceId_key"
ON "PaymentTransaction"("providerPreferenceId");
