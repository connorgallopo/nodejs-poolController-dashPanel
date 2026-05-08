import { describe, it, expect } from 'vitest';
import * as schemas from './schemas';
import payloadsRaw from '../../../tests/fixtures/socketEvents/payloads.json';

const payloads = payloadsRaw as Record<string, unknown>;

const cases: Array<[event: string, schemaKey: keyof typeof schemas]> = [
  ['controller', 'ControllerSchema'],
  ['body', 'BodySchema'],
  ['circuit', 'CircuitSchema'],
  ['feature', 'FeatureSchema'],
  ['circuitGroup', 'CircuitGroupSchema'],
  ['lightGroup', 'LightGroupSchema'],
  ['intellibrite', 'IntellibriteSchema'],
  ['pump', 'PumpSchema'],
  ['pumpExt', 'PumpExtSchema'],
  ['valve', 'ValveSchema'],
  ['chlorinator', 'ChlorinatorSchema'],
  ['chemController', 'ChemControllerSchema'],
  ['chemDoser', 'ChemDoserSchema'],
  ['chemicalDose', 'ChemicalDoseSchema'],
  ['heater', 'HeaterSchema'],
  ['schedule', 'ScheduleSchema'],
  ['equipment', 'EquipmentSchema'],
  ['equipmentMessage', 'EquipmentMessageSchema'],
  ['delays', 'DelaysSchema'],
  ['config', 'ConfigSchema'],
  ['panelMode', 'PanelModeSchema'],
  ['temps', 'TempsSchema'],
  ['filter', 'FilterSchema'],
  ['virtualCircuit', 'VirtualCircuitSchema'],
  ['virtualEquipment', 'VirtualEquipmentSchema'],
  ['screenlogicStats', 'ScreenLogicStatsSchema'],
  ['logMessage', 'LogMessageSchema'],
  ['rs485Stats', 'Rs485StatsSchema'],
];

describe('event schemas', () => {
  it.each(cases)('parses %s payload', (event, schemaKey) => {
    const sample = payloads[event];
    if (sample === undefined) return;
    const schema = schemas[schemaKey] as { parse: (x: unknown) => unknown };
    expect(() => schema.parse(sample)).not.toThrow();
  });

  // sysmessages is emitted as a full array (State.ts:911/933/940). The fixture
  // exposes it via _example since the top-level field is array-shaped.
  it('parses sysmessages array', () => {
    const sample = payloads.sysmessages as { _example?: unknown } | undefined;
    if (!sample || sample._example === undefined) return;
    expect(() => schemas.SysMessagesSchema.parse(sample._example)).not.toThrow();
  });
});
