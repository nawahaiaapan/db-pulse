"use client";

import { useEffect, useState } from "react";
import { BellRing, Clock3, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { DEFAULT_USER_SETTINGS, type UserSettings } from "@/lib/settings";

const fieldClassName =
  "mt-2 h-11 w-full rounded-xl border border-[#dfe7df] bg-white px-3 text-sm text-[#26372c] outline-none focus:border-[#6b9b79]";

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try {
        const response = await fetch("/api/settings");
        const body = await response.json();
        if (!response.ok || !body.success) {
          throw new Error(body.error?.message ?? "Could not load settings.");
        }
        if (active) setSettings(body.data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load settings.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSettings();
    return () => { active = false; };
  }, []);

  function updateSetting<Key extends keyof UserSettings>(key: Key, value: UserSettings[Key]) {
    setSettings((current) => ({ ...current, [key]: value }));
    setError("");
    setNotice("");
  }

  async function saveSettings(nextSettings: UserSettings = settings) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSettings),
      });
      const body = await response.json();
      if (!response.ok || !body.success) {
        throw new Error(body.error?.message ?? "Could not save settings.");
      }
      setSettings(body.data);
      setNotice("Saved. The next monitoring cycle applies these rules; previous alert history remains available.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-sm text-[#2e704e]">Preferences</p>
        <h1 className="mt-1 text-3xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-[#77867b]">
          Tune monitoring and alerts for all databases in your workspace.
        </p>
      </div>

      <form
        className="max-w-3xl space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void saveSettings();
        }}
      >
        <section className="rounded-2xl border border-[#e3e9e2] bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eff3df] text-[#52764f]">
              <Clock3 className="size-5" />
            </div>
            <div>
              <h2 className="font-semibold">Monitoring</h2>
              <p className="mt-1 text-sm text-[#77867b]">
                Choose how often the background worker collects database metrics.
              </p>
            </div>
          </div>
          <label className="mt-5 block max-w-sm text-sm text-[#3e5044]">
            Collection interval
            <select
              value={settings.monitoringIntervalSeconds}
              onChange={(event) => updateSetting("monitoringIntervalSeconds", Number(event.target.value) as UserSettings["monitoringIntervalSeconds"])}
              className={fieldClassName}
              disabled={loading || saving}
            >
              <option value={10}>Every 10 seconds</option>
              <option value={30}>Every 30 seconds</option>
              <option value={60}>Every 60 seconds</option>
            </select>
          </label>
          <p className="mt-2 text-xs text-[#77867b]">
            The worker checks for due collections every second. This setting applies to each connected database.
          </p>
        </section>

        <section className="rounded-2xl border border-[#e3e9e2] bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eff3df] text-[#52764f]">
              <BellRing className="size-5" />
            </div>
            <div>
              <h2 className="font-semibold">Alert rules</h2>
              <p className="mt-1 text-sm text-[#77867b]">
                Set warning and critical levels. Critical connection usage must be higher than warning; critical cache hit ratio must be lower.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-[#3e5044]">
              Connection usage warning (%)
              <input
                type="number"
                min={1}
                max={99}
                value={settings.connectionUsageWarningPercent}
                onChange={(event) => updateSetting("connectionUsageWarningPercent", Number(event.target.value))}
                className={fieldClassName}
                disabled={loading || saving}
              />
            </label>
            <label className="text-sm text-[#3e5044]">
              Connection usage critical (%)
              <input
                type="number"
                min={2}
                max={100}
                value={settings.connectionUsageCriticalPercent}
                onChange={(event) => updateSetting("connectionUsageCriticalPercent", Number(event.target.value))}
                className={fieldClassName}
                disabled={loading || saving}
              />
            </label>
            <label className="text-sm text-[#3e5044]">
              Cache hit warning (below %)
              <input
                type="number"
                min={1}
                max={99}
                value={settings.cacheHitWarningPercent}
                onChange={(event) => updateSetting("cacheHitWarningPercent", Number(event.target.value))}
                className={fieldClassName}
                disabled={loading || saving}
              />
            </label>
            <label className="text-sm text-[#3e5044]">
              Cache hit critical (below %)
              <input
                type="number"
                min={0}
                max={98}
                value={settings.cacheHitCriticalPercent}
                onChange={(event) => updateSetting("cacheHitCriticalPercent", Number(event.target.value))}
                className={fieldClassName}
                disabled={loading || saving}
              />
            </label>
            <label className="text-sm text-[#3e5044] sm:col-span-2 sm:max-w-sm">
              Alert cooldown
              <select
                value={settings.alertCooldownMinutes}
                onChange={(event) => updateSetting("alertCooldownMinutes", Number(event.target.value) as UserSettings["alertCooldownMinutes"])}
                className={fieldClassName}
                disabled={loading || saving}
              >
                <option value={5}>5 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </label>
          </div>
          <p className="mt-3 text-xs text-[#77867b]">
            Long-running queries are still detected after 30 seconds.
          </p>
        </section>

        <section className="rounded-2xl border border-[#e3e9e2] bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eff3df] text-[#52764f]">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h2 className="font-semibold">Security</h2>
              <p className="mt-1 text-sm text-[#5f7064]">
                Database passwords are encrypted at rest with AES-256-GCM. SQL execution is restricted to read-only transactions with statement timeouts and row limits.
              </p>
            </div>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-[#fbebea] p-3 text-sm text-[#b34b48]">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-[#e9f4ec] p-3 text-sm text-[#347a4b]">{notice}</p>}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setSettings(DEFAULT_USER_SETTINGS);
              void saveSettings(DEFAULT_USER_SETTINGS);
            }}
            disabled={loading || saving}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#dfe7df] px-4 text-sm text-[#3e5044] disabled:opacity-50"
          >
            <RotateCcw className="size-4" />
            Reset to defaults
          </button>
          <button
            type="submit"
            disabled={loading || saving}
            className="flex h-10 items-center gap-2 rounded-xl bg-[#285c43] px-4 text-sm font-medium text-white disabled:opacity-50"
          >
            <Save className="size-4" />
            {saving ? "Saving..." : loading ? "Loading..." : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
