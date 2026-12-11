ALTER TABLE "Transaction"
ADD CONSTRAINT transaction_amount_positive CHECK ("amount" > 0),
ADD CONSTRAINT transaction_type_valid CHECK ("type" IN ('income', 'expense')),
ADD CONSTRAINT transaction_bill_and_month CHECK (("billId" IS NULL) = ("referenceMonth" IS NULL)),
ADD CONSTRAINT transaction_month_first_day CHECK (EXTRACT(DAY FROM "referenceMonth") = 1);

ALTER TABLE "Category"
ADD CONSTRAINT category_type_valid CHECK ("type" IN ('income', 'expense', 'both'));