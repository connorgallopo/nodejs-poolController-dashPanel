import { useEffect } from 'react';
import type { QueryClient, QueryKey } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import * as schemas from './schemas';
import { isInFlight, enqueue } from './inFlightMutations';

// One handler per Socket.IO event njsPC emits. The cache-key shape comes from
// inventories/socket-events.md and spec Appendix A. Categories:
//   replace      — singleton entries (controller, equipment, delays, ...)
//   upsertById   — collections keyed by id (circuits, bodies, pumps, ...)
//   replaceById  — keyed singletons (chemController/id, chlorinator/id, ...)
//   append       — history streams (chemicalDose, equipmentMessage, logMessage)
//
// During an in-flight mutation for the relevant entity key, applications are
// queued via inFlightMutations.enqueue; mutations.ts drains the queue in
// onSettled so the broadcast lands after the REST round-trip completes.

type Apply = () => void;

function gate(gateKey: string, fn: Apply): void {
  if (isInFlight(gateKey)) enqueue(gateKey, fn);
  else fn();
}

function replace<T>(qc: QueryClient, key: QueryKey, value: T): void {
  qc.setQueryData(key, value);
}

function upsertById<T extends { id?: number }>(qc: QueryClient, key: QueryKey, item: T): void {
  qc.setQueryData(key, (prev: unknown) => {
    const list = Array.isArray(prev) ? (prev as T[]) : [];
    const idx = list.findIndex((x) => x?.id === item.id);
    if (idx === -1) return [...list, item];
    const next = list.slice();
    next[idx] = { ...list[idx], ...item };
    return next;
  });
}

function append<T>(qc: QueryClient, key: QueryKey, item: T): void {
  qc.setQueryData(key, (prev: unknown) => {
    const list = Array.isArray(prev) ? (prev as T[]) : [];
    return [...list, item];
  });
}

export function useSocketSync(socket: Socket, qc: QueryClient): void {
  useEffect(() => {
    // --- replace (singletons) ---

    const onController = (data: unknown) => {
      const parsed = schemas.ControllerSchema.parse(data);
      gate('controller', () => replace(qc, ['controller'], parsed));
    };
    const onEquipment = (data: unknown) => {
      const parsed = schemas.EquipmentSchema.parse(data);
      gate('equipment', () => replace(qc, ['equipment'], parsed));
    };
    const onDelays = (data: unknown) => {
      const parsed = schemas.DelaysSchema.parse(data);
      replace(qc, ['system', 'delays'], parsed);
    };
    const onPanelMode = (data: unknown) => {
      const parsed = schemas.PanelModeSchema.parse(data);
      replace(qc, ['system', 'panelMode'], parsed);
    };
    const onTemps = (data: unknown) => {
      const parsed = schemas.TempsSchema.parse(data);
      replace(qc, ['temperatures'], parsed);
    };
    const onIntellibrite = (data: unknown) => {
      const parsed = schemas.IntellibriteSchema.parse(data);
      replace(qc, ['lights', 'intellibrite'], parsed);
    };
    const onVirtualEquipment = (data: unknown) => {
      const parsed = schemas.VirtualEquipmentSchema.parse(data);
      replace(qc, ['virtualEquipment'], parsed);
    };
    const onScreenLogicStats = (data: unknown) => {
      const parsed = schemas.ScreenLogicStatsSchema.parse(data);
      replace(qc, ['screenlogicStats'], parsed);
    };
    const onSysMessages = (data: unknown) => {
      const parsed = schemas.SysMessagesSchema.parse(data);
      replace(qc, ['equipment', 'messages'], parsed);
    };

    // --- upsert by id (collections) ---

    const onBody = (data: unknown) => {
      const parsed = schemas.BodySchema.parse(data);
      gate(`body:${parsed.id}`, () => upsertById(qc, ['bodies'], parsed));
    };
    const onCircuit = (data: unknown) => {
      const parsed = schemas.CircuitSchema.parse(data);
      gate(`circuit:${parsed.id}`, () => upsertById(qc, ['circuits'], parsed));
    };
    const onFeature = (data: unknown) => {
      const parsed = schemas.FeatureSchema.parse(data);
      gate(`feature:${parsed.id}`, () => upsertById(qc, ['features'], parsed));
    };
    const onCircuitGroup = (data: unknown) => {
      const parsed = schemas.CircuitGroupSchema.parse(data);
      gate(`circuitGroup:${parsed.id}`, () => upsertById(qc, ['circuitGroups'], parsed));
    };
    const onLightGroup = (data: unknown) => {
      const parsed = schemas.LightGroupSchema.parse(data);
      gate(`lightGroup:${parsed.id}`, () => upsertById(qc, ['lights', 'groups'], parsed));
    };
    const onPump = (data: unknown) => {
      const parsed = schemas.PumpSchema.parse(data);
      gate(`pump:${parsed.id}`, () => upsertById(qc, ['pumps'], parsed));
    };
    const onPumpExt = (data: unknown) => {
      const parsed = schemas.PumpExtSchema.parse(data);
      gate(`pump:${parsed.id}`, () => upsertById(qc, ['pumps'], parsed));
    };
    const onValve = (data: unknown) => {
      const parsed = schemas.ValveSchema.parse(data);
      gate(`valve:${parsed.id}`, () => upsertById(qc, ['valves'], parsed));
    };
    const onHeater = (data: unknown) => {
      const parsed = schemas.HeaterSchema.parse(data);
      gate(`heater:${parsed.id}`, () => upsertById(qc, ['heaters'], parsed));
    };
    const onSchedule = (data: unknown) => {
      const parsed = schemas.ScheduleSchema.parse(data);
      gate(`schedule:${parsed.id}`, () => upsertById(qc, ['schedules'], parsed));
    };
    const onFilter = (data: unknown) => {
      const parsed = schemas.FilterSchema.parse(data);
      gate(`filter:${parsed.id}`, () => upsertById(qc, ['filters'], parsed));
    };
    const onVirtualCircuit = (data: unknown) => {
      const parsed = schemas.VirtualCircuitSchema.parse(data);
      gate(`virtualCircuit:${parsed.id}`, () => upsertById(qc, ['virtualCircuits'], parsed));
    };

    // --- replace by id (chemistry singletons keyed by id) ---

    const onChlorinator = (data: unknown) => {
      const parsed = schemas.ChlorinatorSchema.parse(data);
      gate(`chlorinator:${parsed.id}`, () =>
        replace(qc, ['chemistry', 'chlorinator', parsed.id], parsed),
      );
    };
    const onChemController = (data: unknown) => {
      const parsed = schemas.ChemControllerSchema.parse(data);
      gate(`chemController:${parsed.id}`, () =>
        replace(qc, ['chemistry', 'controller', parsed.id], parsed),
      );
    };
    const onChemDoser = (data: unknown) => {
      const parsed = schemas.ChemDoserSchema.parse(data);
      gate(`chemDoser:${parsed.id}`, () => replace(qc, ['chemistry', 'doser', parsed.id], parsed));
    };

    // --- append (history streams) ---

    const onChemicalDose = (data: unknown) => {
      const parsed = schemas.ChemicalDoseSchema.parse(data);
      append(qc, ['chemistry', 'doseHistory', parsed.id], parsed);
    };
    const onEquipmentMessage = (data: unknown) => {
      const parsed = schemas.EquipmentMessageSchema.parse(data);
      append(qc, ['equipment', 'messages'], parsed);
    };
    const onLogMessage = (data: unknown) => {
      const parsed = schemas.LogMessageSchema.parse(data);
      append(qc, ['messages', 'log'], parsed);
    };

    // --- special ---

    const onRs485Stats = (data: unknown) => {
      const parsed = schemas.Rs485StatsSchema.parse(data);
      replace(qc, ['messages', 'rs485Stats', parsed.portId], parsed);
    };
    const onConfig = () => {
      // Config-changed is a generic signal; the safest response is to
      // invalidate everything and let active queries refetch.
      void qc.invalidateQueries();
    };
    const onConnect = () => {
      // Reconnect (or first connect) — assume cache is stale and invalidate.
      void qc.invalidateQueries();
    };

    socket.on('controller', onController);
    socket.on('equipment', onEquipment);
    socket.on('delays', onDelays);
    socket.on('panelMode', onPanelMode);
    socket.on('temps', onTemps);
    socket.on('intellibrite', onIntellibrite);
    socket.on('virtualEquipment', onVirtualEquipment);
    socket.on('screenlogicStats', onScreenLogicStats);
    socket.on('sysmessages', onSysMessages);
    socket.on('body', onBody);
    socket.on('circuit', onCircuit);
    socket.on('feature', onFeature);
    socket.on('circuitGroup', onCircuitGroup);
    socket.on('lightGroup', onLightGroup);
    socket.on('pump', onPump);
    socket.on('pumpExt', onPumpExt);
    socket.on('valve', onValve);
    socket.on('heater', onHeater);
    socket.on('schedule', onSchedule);
    socket.on('filter', onFilter);
    socket.on('virtualCircuit', onVirtualCircuit);
    socket.on('chlorinator', onChlorinator);
    socket.on('chemController', onChemController);
    socket.on('chemDoser', onChemDoser);
    socket.on('chemicalDose', onChemicalDose);
    socket.on('equipmentMessage', onEquipmentMessage);
    socket.on('logMessage', onLogMessage);
    socket.on('rs485Stats', onRs485Stats);
    socket.on('config', onConfig);
    socket.on('connect', onConnect);

    return () => {
      socket.off('controller', onController);
      socket.off('equipment', onEquipment);
      socket.off('delays', onDelays);
      socket.off('panelMode', onPanelMode);
      socket.off('temps', onTemps);
      socket.off('intellibrite', onIntellibrite);
      socket.off('virtualEquipment', onVirtualEquipment);
      socket.off('screenlogicStats', onScreenLogicStats);
      socket.off('sysmessages', onSysMessages);
      socket.off('body', onBody);
      socket.off('circuit', onCircuit);
      socket.off('feature', onFeature);
      socket.off('circuitGroup', onCircuitGroup);
      socket.off('lightGroup', onLightGroup);
      socket.off('pump', onPump);
      socket.off('pumpExt', onPumpExt);
      socket.off('valve', onValve);
      socket.off('heater', onHeater);
      socket.off('schedule', onSchedule);
      socket.off('filter', onFilter);
      socket.off('virtualCircuit', onVirtualCircuit);
      socket.off('chlorinator', onChlorinator);
      socket.off('chemController', onChemController);
      socket.off('chemDoser', onChemDoser);
      socket.off('chemicalDose', onChemicalDose);
      socket.off('equipmentMessage', onEquipmentMessage);
      socket.off('logMessage', onLogMessage);
      socket.off('rs485Stats', onRs485Stats);
      socket.off('config', onConfig);
      socket.off('connect', onConnect);
    };
  }, [socket, qc]);
}
