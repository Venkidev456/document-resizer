'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { buildSpecChecks, formatFromBytes, type MeasuredOutput, type SpecCheck, type SpecRules } from '@/lib/specChecks';
import { trackEvent } from '@/lib/analytics';

interface SpecChecklistProps {
  output: Blob;
  rules: SpecRules;
  /** e.g. "SSC CGL photo". */
  ruleSource: string;
  /** True when the preset was checked against the official notification. */
  verified?: boolean;
  /** GA4 parameters. */
  tool: string;
  exam?: string;
  document?: string;
}

async function measure(blob: Blob): Promise<MeasuredOutput> {
  const format = formatFromBytes(new Uint8Array(await blob.slice(0, 8).arrayBuffer()));
  const measured: MeasuredOutput = { sizeBytes: blob.size, format };
  if ((format === 'jpg' || format === 'png') && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      measured.width = bitmap.width;
      measured.height = bitmap.height;
      bitmap.close();
    } catch {
      // Leave the size unmeasured; the dimensions row is then not shown.
    }
  }
  return measured;
}

/** Ticks or warnings for each rule the preset defines, measured from the finished file itself. */
export default function SpecChecklist({ output, rules, ruleSource, verified = false, tool, exam, document }: SpecChecklistProps) {
  const [checks, setChecks] = useState<SpecCheck[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setChecks(null);
    measure(output)
      .then((measured) => {
        if (cancelled) return;
        const nextChecks = buildSpecChecks(measured, rules);
        setChecks(nextChecks);
        if (nextChecks.length > 0) {
          trackEvent('spec_check_shown', {
            tool,
            ...(exam ? { exam } : {}),
            ...(document ? { document } : {}),
            all_passed: nextChecks.every((check) => check.passed),
          });
        }
      })
      .catch(() => {
        if (!cancelled) setChecks([]);
      });
    return () => {
      cancelled = true;
    };
    // Rules are plain numbers; compare them by value so a new object each render doesn't re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [output, rules.minKB, rules.maxKB, rules.width, rules.height, rules.format, tool, exam, document]);

  if (!checks || checks.length === 0) return null;
  const allPassed = checks.every((check) => check.passed);

  return (
    <div data-testid="spec-checklist" data-all-passed={allPassed} className="mt-5 border border-gray-200 p-4">
      <p className="text-sm font-semibold text-gray-900">Checked against the {ruleSource} rules</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {checks.map((check) => (
          <li
            key={check.id}
            data-testid={`spec-check-${check.id}`}
            data-passed={check.passed}
            className={`flex items-start gap-2 ${check.passed ? 'text-green-800' : 'text-amber-800'}`}
          >
            {check.passed ? (
              <CheckCircle2 size={17} className="mt-0.5 flex-shrink-0" aria-label="Meets the rule" />
            ) : (
              <AlertTriangle size={17} className="mt-0.5 flex-shrink-0" aria-label="Does not meet the rule" />
            )}
            <span>{check.label}</span>
          </li>
        ))}
      </ul>
      {!allPassed && (
        <p className="mt-2 text-xs text-amber-800">
          Your settings differ from these rules. Use the preset values in Output settings if your form needs them.
        </p>
      )}
      {!verified && (
        <p className="mt-2 text-xs text-gray-600">These limits come from KbSnap&apos;s preset. Confirm them in the official instructions.</p>
      )}
    </div>
  );
}
