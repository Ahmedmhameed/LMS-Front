import { useTranslation } from "react-i18next";
import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import { User, Building, Landmark, AlignLeft, CheckCircle2, AlertCircle, Save, Image } from 'lucide-react';
import { Panel } from '../ui/Panel';
import type { User as UserType } from '../../types';

export function UserProfileEditor() {
  const { t } = useTranslation();
  const { user, token, updateUser } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [institution, setInstitution] = useState(user?.profile?.institution ?? '');
  const [department, setDepartment] = useState(user?.profile?.department ?? '');
  const [bio, setBio] = useState(user?.profile?.bio ?? '');
  const [avatar, setAvatar] = useState(user?.profile?.avatar ?? '');

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setMessage(null);

    const res = await callApi('PUT', '/profile', {
      token,
      body: {
        name,
        institution,
        department,
        bio,
        avatar,
      },
    });

    setIsSaving(false);

    if (res.error || !res.data) {
      setMessage({ type: 'error', text: res.error || 'Failed to update profile.' });
    } else {
      updateUser(res.data as UserType);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    }
  };

  return (
    <Panel variant="bordered" className="p-6 space-y-6 bg-surface-elevated border-border">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <User className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-display font-semibold text-text">{t("ui.profileInformation")}</h3>
      </div>

      {message && (
        <div
          className={`p-3 rounded-md text-xs font-mono flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-success-500/10 border border-success-500/20 text-success-400'
              : 'bg-danger-500/10 border border-danger-500/20 text-danger-400'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        <div>
          <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">
            {t("ui.fullName2")}
          </label>
          <div className="relative">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full ps-9 pe-3 py-2 rounded-[8px] bg-surface border border-border text-sm text-text focus:outline-none focus:border-primary"
            />
            <User className="w-4 h-4 text-subtle absolute start-3 top-2.5" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">
              {t("ui.institutionSchool")}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder={t("ui.eGStanfordUniversity")}
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full ps-9 pe-3 py-2 rounded-[8px] bg-surface border border-border text-sm text-text focus:outline-none focus:border-primary"
              />
              <Landmark className="w-4 h-4 text-subtle absolute start-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">
              {t("ui.departmentFaculty")}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder={t("ui.eGComputerScience")}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full ps-9 pe-3 py-2 rounded-[8px] bg-surface border border-border text-sm text-text focus:outline-none focus:border-primary"
              />
              <Building className="w-4 h-4 text-subtle absolute start-3 top-2.5" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">
            {t("ui.avatarUrl")}
          </label>
          <div className="relative">
            <input
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="w-full ps-9 pe-3 py-2 rounded-[8px] bg-surface border border-border text-sm text-text focus:outline-none focus:border-primary"
            />
            <Image className="w-4 h-4 text-subtle absolute start-3 top-2.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">
            {t("ui.bioSummary")}
          </label>
          <div className="relative">
            <textarea
              rows={3}
              placeholder={t("ui.writeABriefIntroduction")}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full ps-9 pe-3 py-2 rounded-[8px] bg-surface border border-border text-sm text-text focus:outline-none focus:border-primary"
            />
            <AlignLeft className="w-4 h-4 text-subtle absolute start-3 top-3" />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 rounded-[8px] bg-primary hover:bg-primary-hover text-white text-xs font-mono font-medium uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? t("ui.saving") : t("ui.saveProfileChanges")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
