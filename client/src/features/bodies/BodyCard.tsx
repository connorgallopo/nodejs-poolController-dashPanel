import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useCircuitMutation, useBodySetpointMutation, useHeatModeMutation } from '@/lib/mutations';
import type { Body, Circuit } from '@/lib/schemas';
import { TempControl } from './TempControl';
import { HeatModeSelect } from './HeatModeSelect';

interface BodyCardProps {
  data: Body;
}

// Per-body summary tile (Spa, Pool, etc). Toggling the body delegates to
// the underlying circuit (bodyId 1 maps to circuit 6, bodyId 2 to circuit
// 1 — see AGENTS.md for the IntelliCenter mapping). The setpoint and heat
// mode controls dispatch their own scoped mutations.
export function BodyCard({ data }: BodyCardProps) {
  const { data: circuits } = useQuery<Circuit[]>({
    queryKey: ['circuits'],
    queryFn: () => Promise.resolve([] as Circuit[]),
  });
  const circuit = circuits?.find((c) => c.id === data.circuit);
  const isOn = data.isOn ?? circuit?.isOn ?? false;

  const toggle = useCircuitMutation();
  const setpoint = useBodySetpointMutation();
  const heatMode = useHeatModeMutation();

  // Heat-mode options come from the body's reported heaterOptions block; if
  // none are present we surface a minimal Off/Heater pair so the control is
  // still usable while the controller config syncs.
  const modeOptions = buildModeOptions(data);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">{data.name ?? `Body ${data.id}`}</CardTitle>
        <Switch
          checked={isOn}
          onCheckedChange={(next) => {
            if (typeof data.circuit !== 'number') return;
            toggle.mutate({ id: data.circuit, isOn: next });
          }}
          aria-label={`Toggle ${data.name ?? 'body'}`}
        />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold tabular-nums">
            {data.temp != null ? `${data.temp}°` : '—'}
          </span>
          {data.setPoint != null ? (
            <span className="text-muted-foreground text-xs">set {data.setPoint}°</span>
          ) : null}
        </div>
        {data.setPoint != null ? (
          <TempControl
            bodyId={data.id}
            setPoint={data.setPoint}
            onChange={(next) => setpoint.mutate({ id: data.id, heatSetpoint: next })}
          />
        ) : null}
        {modeOptions.length > 0 ? (
          <HeatModeSelect
            options={modeOptions}
            value={data.heatMode?.val ?? 0}
            onChange={(next) => heatMode.mutate({ id: data.id, mode: next })}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}

function buildModeOptions(body: Body): Array<{ val: number; name: string; desc?: string }> {
  const opts = body.heaterOptions ?? {};
  const list: Array<{ val: number; name: string; desc?: string }> = [
    { val: 0, name: 'off', desc: 'Off' },
  ];
  if ((opts.gas ?? 0) > 0 || (opts.mastertemp ?? 0) > 0 || (opts.maxetherm ?? 0) > 0) {
    list.push({ val: 1, name: 'heater', desc: 'Heater' });
  }
  if ((opts.solar ?? 0) > 0) list.push({ val: 2, name: 'solar', desc: 'Solar' });
  if ((opts.heatpump ?? 0) > 0 || (opts.hpump ?? 0) > 0) {
    list.push({ val: 3, name: 'heatpump', desc: 'Heat Pump' });
  }
  return list;
}
