-- CreateIndex
CREATE UNIQUE INDEX "plans_audience_name_en_key" ON "plans"("audience", "name_en");

-- CreateIndex
CREATE UNIQUE INDEX "plans_audience_name_my_key" ON "plans"("audience", "name_my");

