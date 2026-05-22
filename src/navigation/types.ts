export type AgentTabParamList = {
  PendingShipments: undefined;
  VerificationForm: { shipmentId: string; harvestId?: string };
  RegisterFarmer: undefined;
  MyVerifications: undefined;
  Profile: undefined;
};

export type AdminTabParamList = {
  UserManagement: undefined;
  PendingFarmers: undefined;
  ShipmentControl: undefined;
  ManualShipment: undefined;
  ManualOrders: undefined;
  ManualPayout: undefined;
  Deposit: undefined;
  AuditLogs: undefined;
  Pricing: undefined;
  Profile: undefined;
};