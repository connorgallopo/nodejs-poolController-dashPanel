import { z } from 'zod';

// njsPC frequently emits enum-like { val, name, desc? } triples. The shape is
// stable across events but individual fields can be missing depending on the
// emitter, so keep all three optional and stay open to extras.
export const EnumRefSchema = z
  .object({
    val: z.number().optional(),
    name: z.string().optional(),
    desc: z.string().optional(),
  })
  .passthrough();

const numberOrNull = z.number().nullable();
const stringOrNull = z.string().nullable();

export const ControllerSchema = z
  .object({
    controllerType: z.string().optional(),
    name: z.string().optional(),
    model: z.string().optional(),
    single: z.boolean().optional(),
    shared: z.boolean().optional(),
    dual: z.boolean().optional(),
    maxValves: z.number().optional(),
    maxCircuits: z.number().optional(),
    maxFeatures: z.number().optional(),
    maxBodies: z.number().optional(),
    maxSchedules: z.number().optional(),
    maxPumps: z.number().optional(),
    maxHeaters: z.number().optional(),
    maxCircuitGroups: z.number().optional(),
    maxLightGroups: z.number().optional(),
    messages: z.array(z.unknown()).optional(),
    pluginAddress: z.number().optional(),
    registration: z.object({ status: z.number().optional() }).passthrough().optional(),
    softwareVersion: z.string().optional(),
    bootLoaderVersion: z.string().optional(),
  })
  .passthrough();
export type Controller = z.infer<typeof ControllerSchema>;

export const HeaterOptionsSchema = z
  .object({
    total: z.number().optional(),
    gas: z.number().optional(),
    solar: z.number().optional(),
    heatpump: z.number().optional(),
    ultratemp: z.number().optional(),
    hybrid: z.number().optional(),
    mastertemp: z.number().optional(),
    maxetherm: z.number().optional(),
    hpump: z.number().optional(),
  })
  .passthrough();

export const BodySchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    circuit: z.number().optional(),
    isOn: z.boolean().optional(),
    temp: numberOrNull.optional(),
    setPoint: z.number().optional(),
    heatMode: EnumRefSchema.optional(),
    heatStatus: EnumRefSchema.optional(),
    heaterOptions: HeaterOptionsSchema.optional(),
  })
  .passthrough();
export type Body = z.infer<typeof BodySchema>;

export const CircuitSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    nameId: z.number().optional(),
    action: EnumRefSchema.optional(),
    type: EnumRefSchema.optional(),
    priority: z.string().optional(),
    showInFeatures: z.boolean().optional(),
    isOn: z.boolean().optional(),
    isActive: z.boolean().optional(),
    level: z.number().optional(),
    color: z.unknown().optional(),
    lightingTheme: z.unknown().optional(),
    commStatus: EnumRefSchema.optional(),
    scheduled: z.boolean().optional(),
    startTime: stringOrNull.optional(),
    endTime: stringOrNull.optional(),
    freezeProtect: z.boolean().optional(),
    startDelay: z.boolean().optional(),
    stopDelay: z.boolean().optional(),
    lockoutOn: z.boolean().optional(),
    lockoutOff: z.boolean().optional(),
    manualPriorityActive: z.boolean().optional(),
  })
  .passthrough();
export type Circuit = z.infer<typeof CircuitSchema>;

export const FeatureSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    nameId: z.number().optional(),
    type: EnumRefSchema.optional(),
    isOn: z.boolean().optional(),
    isActive: z.boolean().optional(),
    showInFeatures: z.boolean().optional(),
    freezeProtect: z.boolean().optional(),
  })
  .passthrough();
export type Feature = z.infer<typeof FeatureSchema>;

export const CircuitGroupMemberSchema = z
  .object({
    id: z.number().optional(),
    circuit: z.number().optional(),
    desiredState: z.number().optional(),
    lightingTheme: z.unknown().optional(),
  })
  .passthrough();

export const CircuitGroupSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    isOn: z.boolean().optional(),
    isActive: z.boolean().optional(),
    action: EnumRefSchema.optional(),
    circuits: z.array(CircuitGroupMemberSchema).optional(),
  })
  .passthrough();
export type CircuitGroup = z.infer<typeof CircuitGroupSchema>;

export const LightGroupMemberSchema = z
  .object({
    id: z.number().optional(),
    circuit: z.number().optional(),
    color: EnumRefSchema.optional(),
    swimDelay: z.number().optional(),
    position: z.number().optional(),
  })
  .passthrough();

export const LightGroupSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    isOn: z.boolean().optional(),
    isActive: z.boolean().optional(),
    action: EnumRefSchema.optional(),
    lightingTheme: EnumRefSchema.optional(),
    circuits: z.array(LightGroupMemberSchema).optional(),
  })
  .passthrough();
export type LightGroup = z.infer<typeof LightGroupSchema>;

export const IntellibriteSchema = z
  .object({
    id: z.number().optional(),
    action: EnumRefSchema.optional(),
    lightingTheme: EnumRefSchema.optional(),
  })
  .passthrough();
export type Intellibrite = z.infer<typeof IntellibriteSchema>;

export const PumpSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    rpm: z.number().optional(),
    watts: z.number().optional(),
    flow: z.number().optional(),
    mode: z.number().optional(),
    driveState: z.number().optional(),
    command: z.number().optional(),
    status: EnumRefSchema.optional(),
    ppc: z.number().optional(),
    time: z.number().optional(),
    isActive: z.boolean().optional(),
  })
  .passthrough();
export type Pump = z.infer<typeof PumpSchema>;

export const PumpCircuitSchema = z
  .object({
    id: z.number().optional(),
    circuit: z.number().optional(),
    speed: z.number().optional(),
    flow: z.number().optional(),
    units: EnumRefSchema.optional(),
  })
  .passthrough();

export const PumpExtSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    rpm: z.number().optional(),
    watts: z.number().optional(),
    flow: z.number().optional(),
    circuits: z.array(PumpCircuitSchema).optional(),
  })
  .passthrough();
export type PumpExt = z.infer<typeof PumpExtSchema>;

export const ValveSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    circuit: z.number().optional(),
    type: EnumRefSchema.optional(),
    isDiverted: z.boolean().optional(),
    isVirtual: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .passthrough();
export type Valve = z.infer<typeof ValveSchema>;

export const ChlorinatorSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    currentOutput: z.number().optional(),
    targetOutput: z.number().optional(),
    saltLevel: z.number().optional(),
    saltRequired: z.number().optional(),
    status: EnumRefSchema.optional(),
    superChlor: z.boolean().optional(),
    superChlorHours: z.number().optional(),
    superChlorRemaining: z.number().optional(),
    body: EnumRefSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .passthrough();
export type Chlorinator = z.infer<typeof ChlorinatorSchema>;

export const ChemTankSchema = z
  .object({
    level: z.number().optional(),
    capacity: z.number().optional(),
    units: EnumRefSchema.optional(),
  })
  .passthrough();
export type ChemTank = z.infer<typeof ChemTankSchema>;

export const ChemPumpSchema = z
  .object({
    isDosing: z.boolean().optional(),
    type: z.string().optional(),
    ratedFlow: z.number().optional(),
  })
  .passthrough();

export const ChemProbeSchema = z
  .object({
    level: z.number().optional(),
    saturationIndex: z.number().optional(),
    tempCompensation: z.boolean().optional(),
  })
  .passthrough();

export const ChemicalSubstateSchema = z
  .object({
    level: z.number().optional(),
    setpoint: z.number().optional(),
    demand: z.number().optional(),
    tank: ChemTankSchema.optional(),
    pump: ChemPumpSchema.optional(),
    probe: ChemProbeSchema.optional(),
    dailyVolumeDosed: z.number().optional(),
    doseHistory: z.array(z.unknown()).optional(),
    useChlorinator: z.boolean().optional(),
  })
  .passthrough();
export type ChemicalSubstate = z.infer<typeof ChemicalSubstateSchema>;

export const ChemControllerSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    address: z.number().optional(),
    body: EnumRefSchema.optional(),
    isActive: z.boolean().optional(),
    ph: ChemicalSubstateSchema.optional(),
    orp: ChemicalSubstateSchema.optional(),
    saturationIndex: z.number().optional(),
    alkalinity: z.number().optional(),
    calciumHardness: z.number().optional(),
    cyanuricAcid: z.number().optional(),
    borates: z.number().optional(),
    warnings: z.record(z.string(), z.unknown()).optional(),
    alarms: z.record(z.string(), z.unknown()).optional(),
    status: EnumRefSchema.optional(),
  })
  .passthrough();
export type ChemController = z.infer<typeof ChemControllerSchema>;

export const ChemDoserSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    isActive: z.boolean().optional(),
    isDosing: z.boolean().optional(),
    level: z.number().optional(),
    setpoint: z.number().optional(),
    tank: ChemTankSchema.optional(),
    pump: ChemPumpSchema.optional(),
    doseHistory: z.array(z.unknown()).optional(),
    status: EnumRefSchema.optional(),
  })
  .passthrough();
export type ChemDoser = z.infer<typeof ChemDoserSchema>;

export const ChemicalDoseSchema = z
  .object({
    id: z.number(),
    chem: z.string().optional(),
    type: z.string().optional(),
    method: z.string().optional(),
    status: z.string().optional(),
    start: stringOrNull.optional(),
    end: stringOrNull.optional(),
    volume: z.number().optional(),
    volumeDosed: z.number().optional(),
    volumeRemaining: z.number().optional(),
    time: z.number().optional(),
    timeDosed: z.number().optional(),
    timeRemaining: z.number().optional(),
    _isManual: z.boolean().optional(),
  })
  .passthrough();
export type ChemicalDose = z.infer<typeof ChemicalDoseSchema>;

export const HeaterSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    isOn: z.boolean().optional(),
    bodyId: z.number().optional(),
    isActive: z.boolean().optional(),
    startTempDelta: z.number().optional(),
  })
  .passthrough();
export type Heater = z.infer<typeof HeaterSchema>;

export const ScheduleDaySchema = z
  .object({
    val: z.number().optional(),
    name: z.string().optional(),
  })
  .passthrough();

export const ScheduleSchema = z
  .object({
    id: z.number(),
    circuit: z.number().optional(),
    startTime: z.number().optional(),
    endTime: z.number().optional(),
    scheduleType: EnumRefSchema.optional(),
    scheduleDays: z
      .object({
        val: z.number().optional(),
        days: z.array(ScheduleDaySchema).optional(),
      })
      .passthrough()
      .optional(),
    heatSource: EnumRefSchema.optional(),
    heatSetpoint: z.number().optional(),
    coolSetpoint: numberOrNull.optional(),
    isActive: z.boolean().optional(),
    isOn: z.boolean().optional(),
    startDate: z.string().optional(),
    display: z.string().optional(),
  })
  .passthrough();
export type Schedule = z.infer<typeof ScheduleSchema>;

export const EquipmentSchema = z
  .object({
    controllerType: z.string().optional(),
    name: z.string().optional(),
    model: z.string().optional(),
    softwareVersion: z.string().optional(),
    bootLoaderVersion: z.string().optional(),
  })
  .passthrough();
export type Equipment = z.infer<typeof EquipmentSchema>;

export const EquipmentMessageSchema = z
  .object({
    id: z.number().optional(),
    code: z.string().optional(),
    category: z.string().optional(),
    eqid: z.number().optional(),
    messageId: z.number().optional(),
    severity: z.string().optional(),
    message: z.string().optional(),
    createdAt: z.string().optional(),
  })
  .passthrough();
export type EquipmentMessage = z.infer<typeof EquipmentMessageSchema>;

// sysmessages is emitted as the full array (State.ts:911/933/940), not a delta.
export const SysMessagesSchema = z.array(EquipmentMessageSchema);
export type SysMessages = z.infer<typeof SysMessagesSchema>;

export const DelaysSchema = z
  .object({
    valveDelay: z.boolean().optional(),
    heaterStartupDelay: z.boolean().optional(),
    heaterCooldownDelay: z.boolean().optional(),
    cleanerStartDelay: z.boolean().optional(),
    cleanerSolarDelay: z.boolean().optional(),
    delayTime: z.number().optional(),
    active: z.array(z.unknown()).optional(),
  })
  .passthrough();
export type Delays = z.infer<typeof DelaysSchema>;

// 'config' is a generic signal — the payload shape varies by which section
// changed. Stay permissive; consumers use it to invalidate query caches.
export const ConfigSchema = z.unknown();
export type Config = z.infer<typeof ConfigSchema>;

export const PanelModeSchema = z
  .object({
    mode: EnumRefSchema.optional(),
    remaining: z.number().optional(),
    elapsed: z.number().optional(),
    timeout: z.number().optional(),
  })
  .passthrough();
export type PanelMode = z.infer<typeof PanelModeSchema>;

export const TempBodySchema = z
  .object({
    id: z.number().optional(),
    name: z.string().optional(),
    circuit: z.number().optional(),
    temp: numberOrNull.optional(),
    setPoint: z.number().optional(),
    isOn: z.boolean().optional(),
    heatMode: EnumRefSchema.optional(),
    heatStatus: EnumRefSchema.optional(),
  })
  .passthrough();

export const TempsSchema = z
  .object({
    units: z.union([EnumRefSchema, z.number()]).optional(),
    air: numberOrNull.optional(),
    solar: numberOrNull.optional(),
    waterSensor1: numberOrNull.optional(),
    waterSensor2: numberOrNull.optional(),
    solarSensor1: numberOrNull.optional(),
    bodies: z.array(TempBodySchema).optional(),
  })
  .passthrough();
export type Temps = z.infer<typeof TempsSchema>;

export const FilterSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    filterType: EnumRefSchema.optional(),
    psi: z.number().optional(),
    needsCleaning: z.number().optional(),
    isActive: z.boolean().optional(),
  })
  .passthrough();
export type Filter = z.infer<typeof FilterSchema>;

export const VirtualCircuitSchema = z
  .object({
    id: z.number(),
    name: z.string().optional(),
    type: EnumRefSchema.optional(),
    isOn: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .passthrough();
export type VirtualCircuit = z.infer<typeof VirtualCircuitSchema>;

export const VirtualEquipmentSchema = z
  .object({
    items: z.array(z.unknown()).optional(),
    collisions: z.array(z.unknown()).optional(),
    lastUpdated: z.string().optional(),
  })
  .passthrough();
export type VirtualEquipment = z.infer<typeof VirtualEquipmentSchema>;

export const ScreenLogicStatsSchema = z
  .object({
    connecting: z.boolean().optional(),
    destroyed: z.boolean().optional(),
    connected: z.boolean().optional(),
    lastConnect: stringOrNull.optional(),
    lastDisconnect: stringOrNull.optional(),
    errors: z.number().optional(),
  })
  .passthrough();
export type ScreenLogicStats = z.infer<typeof ScreenLogicStatsSchema>;

export const LogMessageSchema = z
  .object({
    level: z.string().optional(),
    message: z.string().optional(),
    timestamp: z.string().optional(),
    label: stringOrNull.optional(),
  })
  .passthrough();
export type LogMessage = z.infer<typeof LogMessageSchema>;

export const Rs485StatsSchema = z
  .object({
    portId: z.number().optional(),
    totalBytes: z.number().optional(),
    totalMessages: z.number().optional(),
    totalErrors: z.number().optional(),
    totalSent: z.number().optional(),
    totalReceived: z.number().optional(),
    buffer: z
      .object({
        in: z.number().optional(),
        out: z.number().optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();
export type Rs485Stats = z.infer<typeof Rs485StatsSchema>;
