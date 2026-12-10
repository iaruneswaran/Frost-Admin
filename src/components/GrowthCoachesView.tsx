import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Plus,
  RotateCcw,
  Upload,
  User,
  UserX,
  X,
} from 'lucide-react';
import type { GrowthCoach } from '../types';
import { DynamicStringList } from './DynamicStringList';
import { SearchInput } from './SearchInput';

interface GrowthCoachesViewProps {
  coaches: GrowthCoach[];
  onCreateCoach: (coach: Omit<GrowthCoach, 'id'>) => GrowthCoach;
  onUpdateCoach?: (coach: GrowthCoach) => void;
  onSetCoachPassword?: (email: string, password: string) => void;
  onOpenResetPassword?: (email: string, token: string) => void;
}

type WizardStep = 1 | 2;
type LoadingAction = 'create' | 'reset-email' | 'deactivate' | 'reactivate' | null;

const INITIAL_GOOD_FIT = [''];
const INITIAL_EXPERTISE = [''];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_ABOUT_CHARS = 300;
const MAX_FIT_ITEM_CHARS = 60;
const MAX_EXPERTISE_CHARS = 50;

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function createResetToken(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateStrongPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;

  const nextIndex = (max: number): number => {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
  };

  const chars = [
    upper[nextIndex(upper.length)],
    lower[nextIndex(lower.length)],
    digits[nextIndex(digits.length)],
    symbols[nextIndex(symbols.length)],
  ];

  while (chars.length < 14) {
    chars.push(all[nextIndex(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = nextIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export function GrowthCoachesView({
  coaches,
  onCreateCoach,
  onUpdateCoach,
  onSetCoachPassword,
}: GrowthCoachesViewProps) {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [step, setStep] = useState<WizardStep>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [about, setAbout] = useState('');
  const [email, setEmail] = useState('');
  const [passwordSetup, setPasswordSetup] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [goodFitWhen, setGoodFitWhen] = useState<string[]>(INITIAL_GOOD_FIT);
  const [expertise, setExpertise] = useState<string[]>(INITIAL_EXPERTISE);
  const [error, setError] = useState('');
  const [resetSentEmail, setResetSentEmail] = useState('');
  const [confirmStatusAction, setConfirmStatusAction] = useState<
    'active' | 'deactivated' | null
  >(null);
  const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
  const [expandedCoachId, setExpandedCoachId] = useState<string | null>(null);

  const toggleCoachExpanded = (coachId: string) => {
    setExpandedCoachId((prev) => (prev === coachId ? null : coachId));
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  const clearPendingTimer = () => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingTimer();
    };
  }, []);

  const selectedCoach =
    selectedCoachId !== null
      ? (coaches.find((coach) => coach.id === selectedCoachId) ?? null)
      : null;

  const isCreateMode = selectedCoach === null;

  const populateFormFromCoach = (coach: GrowthCoach) => {
    setAvatarUrl(coach.avatarUrl);
    setName(coach.name);
    setYearsOfExperience(String(coach.yearsOfExperience));
    setAffiliation(coach.affiliation);
    setAbout(coach.about);
    setEmail(coach.email ?? '');
    setPasswordSetup('');
    setShowPassword(false);
    setGoodFitWhen(
      coach.goodFitWhen.length > 0 ? coach.goodFitWhen : INITIAL_GOOD_FIT,
    );
    setExpertise(
      coach.expertise.length > 0 ? coach.expertise : INITIAL_EXPERTISE,
    );
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedCoachId(null);
    setAvatarUrl(undefined);
    setName('');
    setYearsOfExperience('');
    setAffiliation('');
    setAbout('');
    setEmail('');
    setPasswordSetup('');
    setShowPassword(false);
    setGoodFitWhen(INITIAL_GOOD_FIT);
    setExpertise(INITIAL_EXPERTISE);
    setError('');
    setResetSentEmail('');
    setConfirmStatusAction(null);
    setLoadingAction(null);
    clearPendingTimer();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openWizard = () => {
    resetForm();
    setIsWizardOpen(true);
  };

  const openCoachProfile = (coach: GrowthCoach) => {
    clearPendingTimer();
    setStep(1);
    setSelectedCoachId(coach.id);
    setResetSentEmail('');
    setConfirmStatusAction(null);
    setLoadingAction(null);
    populateFormFromCoach(coach);
    setIsWizardOpen(true);
  };

  const closeWizard = () => {
    setIsWizardOpen(false);
    resetForm();
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file for the profile photo.');
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setError('Profile photo must be 2 MB or smaller.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatarUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateProfileStep = (): boolean => {
    const trimmedName = name.trim();
    const parsedYears = Number(yearsOfExperience);
    const trimmedAffiliation = affiliation.trim();
    const trimmedAbout = about.trim();

    if (!trimmedName) {
      setError('Please enter the growth coach name.');
      return false;
    }

    if (!yearsOfExperience || Number.isNaN(parsedYears) || parsedYears < 0) {
      setError('Please enter valid years of experience.');
      return false;
    }

    if (!trimmedAffiliation) {
      setError('Please enter the coach headline or affiliation.');
      return false;
    }

    if (!trimmedAbout) {
      setError('Please enter a short bio in About.');
      return false;
    }

    setError('');
    return true;
  };

  const handleNextStep = () => {
    if (validateProfileStep()) {
      setStep(2);
    }
  };

  const handlePreviousStep = () => {
    setError('');
    setStep(1);
  };

  const validateEmailStep = (): string | null => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter the growth coach email address.');
      return null;
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return null;
    }

    const emailInUse = coaches.some(
      (coach) =>
        coach.id !== selectedCoach?.id &&
        coach.email?.toLowerCase() === trimmedEmail,
    );
    if (emailInUse) {
      setError('A growth coach with this email address already exists.');
      return null;
    }

    return trimmedEmail;
  };

  const handleCreateSubmit = () => {
    if (loadingAction) return;
    if (!validateProfileStep()) {
      setStep(1);
      return;
    }

    const trimmedEmail = validateEmailStep();
    if (!trimmedEmail) return;

    const trimmedPassword = passwordSetup.trim();
    if (trimmedPassword.length > 0 && trimmedPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const payload: Omit<GrowthCoach, 'id'> = {
      name: name.trim(),
      email: trimmedEmail,
      title: affiliation.trim(),
      yearsOfExperience: Number(yearsOfExperience),
      affiliation: affiliation.trim(),
      about: about.trim(),
      avatarUrl,
      goodFitWhen: goodFitWhen.map((item) => item.trim()).filter(Boolean),
      expertise: expertise.map((item) => item.trim()).filter(Boolean),
      passwordSetupStatus: trimmedPassword ? 'completed' : 'pending',
      passwordResetToken: trimmedPassword ? undefined : createResetToken(),
    };

    clearPendingTimer();
    setLoadingAction('create');
    actionTimerRef.current = window.setTimeout(() => {
      actionTimerRef.current = null;
      onCreateCoach(payload);
      if (trimmedPassword) {
        onSetCoachPassword?.(trimmedEmail, trimmedPassword);
      }
      setLoadingAction(null);
      closeWizard();
    }, 650);
  };

  const handleSaveChanges = () => {
    if (!selectedCoach) return;
    if (!validateProfileStep()) {
      setStep(1);
      return;
    }

    const trimmedEmail = validateEmailStep();
    if (!trimmedEmail) return;

    const trimmedPassword = passwordSetup.trim();
    if (trimmedPassword.length > 0 && trimmedPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const updatedGoodFit = goodFitWhen
      .map((item) => item.trim())
      .filter(Boolean);
    const updatedExpertise = expertise
      .map((item) => item.trim())
      .filter(Boolean);

    const updatedCoach: GrowthCoach = {
      ...selectedCoach,
      name: name.trim(),
      email: trimmedEmail,
      title: affiliation.trim(),
      yearsOfExperience: Number(yearsOfExperience),
      affiliation: affiliation.trim(),
      about: about.trim(),
      avatarUrl,
      goodFitWhen: updatedGoodFit,
      expertise: updatedExpertise,
      ...(trimmedPassword
        ? {
            passwordSetupStatus: 'completed' as const,
            passwordResetToken: undefined,
          }
        : {}),
    };

    onUpdateCoach?.(updatedCoach);
    if (trimmedPassword) {
      onSetCoachPassword?.(trimmedEmail, trimmedPassword);
    }
    closeWizard();
  };

  const handleSuggestStrongPassword = () => {
    setPasswordSetup(generateStrongPassword());
    setShowPassword(true);
    if (error) setError('');
  };

  const handleSendPasswordReset = () => {
    if (!selectedCoach || loadingAction) return;
    const trimmedEmail = validateEmailStep();
    if (!trimmedEmail) return;

    const resetToken = createResetToken();
    const updatedCoach: GrowthCoach = {
      ...selectedCoach,
      email: trimmedEmail,
      passwordSetupStatus: 'pending',
      passwordResetToken: resetToken,
    };

    clearPendingTimer();
    setError('');
    setLoadingAction('reset-email');
    actionTimerRef.current = window.setTimeout(() => {
      actionTimerRef.current = null;
      onUpdateCoach?.(updatedCoach);
      setResetSentEmail(trimmedEmail);
      setLoadingAction(null);
    }, 650);
  };

  const handleConfirmStatusChange = (nextStatus: 'active' | 'deactivated') => {
    if (!selectedCoach || loadingAction) return;

    clearPendingTimer();
    setLoadingAction(nextStatus === 'deactivated' ? 'deactivate' : 'reactivate');
    actionTimerRef.current = window.setTimeout(() => {
      actionTimerRef.current = null;
      onUpdateCoach?.({
        ...selectedCoach,
        status: nextStatus,
      });
      setConfirmStatusAction(null);
      setLoadingAction(null);
    }, 650);
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (step === 1) {
      handleNextStep();
    }
  };

  const btnPrimaryCls =
    'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]';
  const btnSecondaryCls =
    'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-border-default bg-surface px-[14px] py-0 text-[13px] font-medium leading-none text-text-primary';
  const btnDangerCls =
    'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-[oklch(53%_0.2_25)] bg-[oklch(53%_0.2_25)] px-[14px] py-0 text-[13px] font-medium leading-none text-white';
  const btnSecondarySmCls =
    'inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3 py-[6px] text-[12px] font-medium leading-none text-text-primary';
  const formInputCls =
    'w-full rounded-[8px] border border-border-default bg-surface px-3 h-[32px] py-0 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100';
  const formTextareaCls =
    'w-full rounded-[8px] border border-border-default bg-surface px-3 py-[9px] text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100';
  const formLabelCls = 'text-[13px] font-medium text-text-primary';
  const formHintCls = 'text-[12px] text-text-muted';

  if (isWizardOpen) {
    return (
      <section>
        <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div>
            <div className="flex min-h-9 items-center gap-[6px]">
              <button
                type="button"
                className="-ml-[10px] inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
                onClick={closeWizard}
                aria-label="Back to Growth Coaches"
                title="Back to Growth Coaches"
              >
                <ChevronLeft size={23} strokeWidth={1.75} />
              </button>
              <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
                {isCreateMode ? 'Create Growth Coach' : selectedCoach.name}
              </h1>
              {!isCreateMode &&
                selectedCoach &&
                selectedCoach.status === 'deactivated' && (
                  <span className="inline-flex items-center gap-[6px] rounded-[6px] border border-border-default bg-surface px-[9px] py-[2px] text-[11.5px] font-medium leading-[1.45] text-text-primary">
                    <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-[#dc2626]" />
                    Account deactivated
                  </span>
                )}
            </div>
          </div>

          {!isCreateMode && selectedCoach && (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
              {selectedCoach.status === 'deactivated' ? (
                confirmStatusAction === 'active' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={`${btnPrimaryCls} h-[32px] min-h-[32px] px-3 py-0 ${loadingAction === 'reactivate' ? '!cursor-wait opacity-85' : ''}`}
                      disabled={loadingAction !== null}
                      onClick={() => handleConfirmStatusChange('active')}
                    >
                      {loadingAction === 'reactivate' ? (
                        <>
                          <Loader2
                            size={14}
                            strokeWidth={2}
                            className="shrink-0 animate-[btnSpin_0.75s_linear_infinite]"
                          />
                          Reactivating...
                        </>
                      ) : (
                        'Confirm Reactivate'
                      )}
                    </button>
                    <button
                      type="button"
                      className={`${btnSecondaryCls} h-[32px] min-h-[32px] px-3 py-0 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-[#8c8c94]`}
                      disabled={loadingAction !== null}
                      onClick={() => setConfirmStatusAction(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={`${btnSecondaryCls} h-[32px] min-h-[32px] px-3 py-0 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-[#8c8c94]`}
                    disabled={loadingAction !== null}
                    title="Restore Coach Dashboard login access for this growth coach."
                    onClick={() => setConfirmStatusAction('active')}
                  >
                    <RotateCcw size={14} strokeWidth={1.85} />
                    Reactivate Account
                  </button>
                )
              ) : confirmStatusAction === 'deactivated' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={`${btnDangerCls} h-[32px] min-h-[32px] px-3 py-0 ${loadingAction === 'deactivate' ? '!cursor-wait opacity-85' : ''}`}
                    disabled={loadingAction !== null}
                    onClick={() => handleConfirmStatusChange('deactivated')}
                  >
                    {loadingAction === 'deactivate' ? (
                      <>
                        <Loader2
                          size={14}
                          strokeWidth={2}
                          className="shrink-0 animate-[btnSpin_0.75s_linear_infinite]"
                        />
                        Deactivating...
                      </>
                    ) : (
                      'Confirm Deactivate'
                    )}
                  </button>
                  <button
                    type="button"
                    className={`${btnSecondaryCls} h-[32px] min-h-[32px] px-3 py-0 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-[#8c8c94]`}
                    disabled={loadingAction !== null}
                    onClick={() => setConfirmStatusAction(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`${btnDangerCls} h-[32px] min-h-[32px] px-3 py-0 disabled:cursor-not-allowed disabled:opacity-50`}
                  disabled={loadingAction !== null}
                  title="Disable Coach Dashboard login access while keeping their profile intact."
                  onClick={() => setConfirmStatusAction('deactivated')}
                >
                  <UserX size={14} strokeWidth={1.85} />
                  Deactivate Account
                </button>
              )}
            </div>
          )}
        </div>

        <form
          id="create-coach-wizard-form"
          className="flex flex-col overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]"
          onSubmit={handleFormSubmit}
          noValidate
        >
          <div
            className="flex items-center gap-4 border-b border-border-subtle bg-[var(--bg-sidebar)] px-6 py-[18px] max-md:flex-col max-md:items-start max-md:gap-[10px] max-md:p-4"
            aria-label="Growth coach onboarding steps"
          >
            <div
              aria-current={step === 1 ? 'step' : undefined}
              className="flex items-center gap-[11px] px-[10px] py-[6px]"
            >
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] text-[12.5px] font-semibold transition-[background-color,border-color,color] duration-150 ${
                  step === 1
                    ? 'border-navy bg-navy text-white'
                    : 'border-[#bfd7fc] bg-[#eaf2ff] text-[#0b66e4]'
                }`}
                aria-hidden="true"
              >
                {step === 2 ? <Check size={14} strokeWidth={2.5} /> : '1'}
              </span>
              <span className="flex flex-col gap-[1px]">
                <span className="text-[13px] font-semibold leading-[1.3] text-text-primary">
                  Coach Profile
                </span>
                <span className="text-[11.5px] leading-[1.3] text-text-muted">
                  Photo, role, experience &amp; bio
                </span>
              </span>
            </div>

            <div
              className={`h-[2px] min-w-[24px] max-w-[140px] flex-1 rounded-full transition-colors duration-200 max-md:hidden ${
                step === 2 ? 'bg-[#bfd7fc]' : 'bg-border-subtle'
              }`}
              aria-hidden="true"
            />

            <div
              aria-current={step === 2 ? 'step' : undefined}
              className="flex items-center gap-[11px] px-[10px] py-[6px]"
            >
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] text-[12.5px] font-semibold transition-[background-color,border-color,color] duration-150 ${
                  step === 2
                    ? 'border-navy bg-navy text-white'
                    : 'border-border-default bg-surface text-text-muted'
                }`}
                aria-hidden="true"
              >
                2
              </span>
              <span className="flex flex-col gap-[1px]">
                <span
                  className={`text-[13px] font-semibold leading-[1.3] ${
                    step === 2 ? 'text-text-primary' : 'text-text-muted'
                  }`}
                >
                  Fit &amp; Expertise
                </span>
                <span className="text-[11.5px] leading-[1.3] text-text-muted">
                  Matching criteria, expertise &amp; password setup
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-[18px] p-6 max-md:px-4 max-md:py-[18px]">
            {step === 1 ? (
              <div className="flex flex-col gap-[18px]">
                <div className="flex flex-col gap-[6px]">
                  <label className={formLabelCls}>Profile Photo</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-[14px]">
                    <div className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-default bg-subtle">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Profile preview"
                          className="block h-full w-full object-cover"
                        />
                      ) : (
                        <User size={20} strokeWidth={1.6} color="#71717a" />
                      )}
                    </div>
                    <div className="flex flex-col gap-[5px]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={btnSecondarySmCls}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload size={13} strokeWidth={1.75} />
                          {avatarUrl ? 'Change photo' : 'Upload profile'}
                        </button>
                        {avatarUrl && (
                          <button
                            type="button"
                            className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-transparent bg-transparent px-3 py-[6px] text-[12px] font-medium leading-none text-text-muted"
                            onClick={removeAvatar}
                          >
                            <X size={13} strokeWidth={1.75} />
                            Remove
                          </button>
                        )}
                      </div>
                      <span className={formHintCls}>
                        PNG, JPG or WEBP (max 2 MB)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 items-stretch gap-x-6 gap-y-[18px] max-md:grid-cols-1 max-md:gap-3">
                  <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-col gap-[6px]">
                      <label className={formLabelCls} htmlFor="coach-name">
                        Name
                      </label>
                      <input
                        id="coach-name"
                        type="text"
                        className={formInputCls}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Priya Raman"
                      />
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <label
                        className={formLabelCls}
                        htmlFor="coach-affiliation"
                      >
                        Headline / Affiliation
                      </label>
                      <input
                        id="coach-affiliation"
                        type="text"
                        className={formInputCls}
                        value={affiliation}
                        onChange={(e) => setAffiliation(e.target.value)}
                        placeholder="Partner, South Asia growth"
                      />
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <label className={formLabelCls} htmlFor="coach-years">
                        Years of experience
                      </label>
                      <input
                        id="coach-years"
                        type="number"
                        min="0"
                        className={formInputCls}
                        value={yearsOfExperience}
                        onChange={(e) => setYearsOfExperience(e.target.value)}
                        placeholder="14"
                      />
                    </div>
                  </div>

                  <div className="flex h-full min-w-0 flex-col gap-[6px]">
                    <label className={formLabelCls} htmlFor="coach-about">
                      About
                    </label>
                    <textarea
                      id="coach-about"
                      className={`${formTextareaCls} min-h-[160px] flex-1 resize-y leading-normal`}
                      maxLength={MAX_ABOUT_CHARS}
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                      placeholder="Has led market entry programmes across India, Bangladesh and Sri Lanka."
                    />
                    <span className={formHintCls}>
                      Maximum {MAX_ABOUT_CHARS} characters ({about.length}/
                      {MAX_ABOUT_CHARS})
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-[18px]">
                <div className="grid grid-cols-2 items-start gap-6 max-[960px]:grid-cols-1 max-[960px]:gap-5">
                  <DynamicStringList
                    label="A good fit when"
                    items={goodFitWhen}
                    onChange={setGoodFitWhen}
                    maxLength={MAX_FIT_ITEM_CHARS}
                    placeholder="Add another fit criterion"
                    placeholders={[
                      'Based in South Asia',
                      'Launching EV or clean-tech products',
                      'Planning multi-city dealer expansion',
                      'Preparing Series A/B market entry',
                    ]}
                    addLabel="Add fit item"
                  />

                  <DynamicStringList
                    label="Expertise"
                    items={expertise}
                    onChange={setExpertise}
                    maxLength={MAX_EXPERTISE_CHARS}
                    placeholder="Add another area of expertise"
                    placeholders={[
                      'South Asia market entry',
                      'Channel & dealer distribution',
                      'B2B go-to-market strategy',
                      'Regulatory & partner readiness',
                    ]}
                    addLabel="Add expertise"
                  />
                </div>

                <hr className="m-0 h-px border-0 bg-[rgba(15,23,42,0.07)]" />

                <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-stretch gap-6 max-[960px]:grid-cols-1 max-[960px]:gap-5">
                  <div className="flex flex-col gap-[14px]">
                    <div className="flex flex-col gap-[6px]">
                      <label className={formLabelCls} htmlFor="coach-email">
                        Coach Email ID
                      </label>
                      <div className="relative flex items-center">
                        <Mail
                          size={15}
                          strokeWidth={1.75}
                          className="pointer-events-none absolute left-3 text-text-muted"
                        />
                        <input
                          id="coach-email"
                          type="email"
                          className={`${formInputCls} pl-9`}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="coach@frostatlas.io"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          className={formLabelCls}
                          htmlFor="coach-password-setup"
                        >
                          Password setup
                        </label>
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center gap-[5px] rounded-[6px] border border-[#d5e2f4] bg-[#f4f8ff] px-2 py-[2px] text-[11.5px] font-semibold text-[#0b66e4] transition-[background-color,border-color] duration-140 hover:border-[#b8d1f5] hover:bg-[#e6f0ff]"
                          onClick={handleSuggestStrongPassword}
                        >
                          <KeyRound size={12} strokeWidth={1.85} />
                          <span>Suggest strong password</span>
                        </button>
                      </div>
                      <div className="relative flex items-center">
                        <Lock
                          size={15}
                          strokeWidth={1.75}
                          className="pointer-events-none absolute left-3 text-text-muted"
                        />
                        <input
                          id="coach-password-setup"
                          type={showPassword ? 'text' : 'password'}
                          className={`${formInputCls} pr-[38px] pl-9`}
                          value={passwordSetup}
                          onChange={(e) => {
                            setPasswordSetup(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder={
                            isCreateMode
                              ? 'Enter or suggest a password'
                              : 'Set a new password or leave blank'
                          }
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          title={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                        >
                          {showPassword ? (
                            <EyeOff size={15} strokeWidth={1.75} />
                          ) : (
                            <Eye size={15} strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col pt-[25px] max-[960px]:pt-0">
                    {isCreateMode ? (
                      <div className="flex w-full flex-1 items-start gap-3 rounded-[var(--radius-md)] border border-[#dbe7fb] bg-[#f4f8ff] px-4 py-[14px]">
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#eaf2ff] text-[#0b66e4]"
                          aria-hidden="true"
                        >
                          <Mail size={16} strokeWidth={1.85} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                          <span className="text-[13px] font-semibold text-text-primary">
                            Password reset &amp; setup email action
                          </span>
                          <p className="m-0 text-[12.5px] leading-normal text-text-secondary">
                            {passwordSetup.trim()
                              ? `Coach login password will be set directly for ${email.trim() || 'this coach'} upon creating the profile.`
                              : `After creating this profile, a password setup email will be sent to ${email.trim() || 'the coach email address'} so the growth coach can set their own password and sign in.`}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex w-full flex-1 items-start gap-3 rounded-[var(--radius-md)] border border-[#dbe7fb] bg-[#f4f8ff] px-4 py-[14px]">
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#eaf2ff] text-[#0b66e4]"
                          aria-hidden="true"
                        >
                          <Mail size={16} strokeWidth={1.85} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-[3px] self-stretch">
                          <span className="text-[13px] font-semibold text-text-primary">
                            Password reset action
                          </span>
                          <p className="m-0 text-[12.5px] leading-normal text-text-secondary">
                            {resetSentEmail
                              ? `Password reset email sent to ${resetSentEmail}.`
                              : selectedCoach.passwordSetupStatus === 'pending'
                                ? `Password setup link is pending for ${selectedCoach.email || 'this coach'}.`
                                : `Send a password reset email to ${email.trim() || selectedCoach.email || 'this coach'} if they forgot their password.`}
                          </p>
                          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                            <button
                              type="button"
                              className={`${btnSecondarySmCls} ${loadingAction === 'reset-email' ? '!cursor-wait opacity-85' : ''}`}
                              disabled={loadingAction !== null}
                              onClick={handleSendPasswordReset}
                            >
                              {loadingAction === 'reset-email' ? (
                                <>
                                  <Loader2
                                    size={13}
                                    strokeWidth={2}
                                    className="shrink-0 animate-[btnSpin_0.75s_linear_infinite]"
                                  />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Mail size={13} strokeWidth={1.85} />
                                  {selectedCoach.passwordSetupStatus ===
                                  'pending'
                                    ? 'Resend Password'
                                    : 'Send Password'}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="m-0 text-[12.5px] text-[#b91c1c]">{error}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border-subtle bg-surface px-6 py-4 max-md:flex-wrap max-md:px-4 max-md:py-[14px]">
            <div className="flex items-center gap-[10px]">
              {step === 2 && (
                <button
                  type="button"
                  className={btnSecondaryCls}
                  onClick={handlePreviousStep}
                >
                  <ChevronLeft size={15} strokeWidth={1.75} />
                  Back
                </button>
              )}
              <button
                type="button"
                className={
                  step === 2
                    ? 'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-transparent bg-transparent px-3 py-0 text-[13px] font-medium leading-none text-text-muted'
                    : btnSecondaryCls
                }
                onClick={closeWizard}
              >
                Cancel
              </button>
            </div>

            <div className="flex items-center gap-[10px]">
              {step === 1 ? (
                <button
                  key="wizard-next-btn"
                  type="button"
                  className={btnPrimaryCls}
                  onClick={handleNextStep}
                >
                  Next
                  <ChevronRight size={15} strokeWidth={1.75} />
                </button>
              ) : isCreateMode ? (
                <button
                  key="wizard-submit-btn"
                  type="button"
                  className={`${btnPrimaryCls} ${loadingAction === 'create' ? '!cursor-wait opacity-85' : ''}`}
                  disabled={loadingAction !== null}
                  onClick={handleCreateSubmit}
                >
                  {loadingAction === 'create' ? (
                    <>
                      <Loader2
                        size={15}
                        strokeWidth={2}
                        className="shrink-0 animate-[btnSpin_0.75s_linear_infinite]"
                      />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Mail size={15} strokeWidth={1.85} />
                      Create Coach &amp; Send Password Email
                    </>
                  )}
                </button>
              ) : (
                <button
                  key="wizard-save-btn"
                  type="button"
                  className={btnPrimaryCls}
                  onClick={handleSaveChanges}
                >
                  <Check size={15} strokeWidth={2} />
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </form>
      </section>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCoaches = normalizedQuery
    ? coaches.filter((coach) =>
      [
        coach.name,
        coach.email ?? '',
        coach.title,
        coach.affiliation,
        coach.about,
      ].some((field) => field.toLowerCase().includes(normalizedQuery)),
    )
    : coaches;

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Growth Coaches
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[220px] shrink-0 max-md:w-full">
            <SearchInput
              id="coaches-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search coaches by name, email, role..."
              variant="header"
            />
          </div>

          <button
            type="button"
            className="inline-flex h-[32px] min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-3 py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            onClick={openWizard}
          >
            <Plus size={15} strokeWidth={2} />
            Create Growth Coach
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]">
        {visibleCoaches.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
            {coaches.length === 0
              ? 'No growth coaches added yet.'
              : 'No matching growth coaches found.'}
          </div>
        ) : (
          visibleCoaches.map((coach) => {
            const isExpanded = expandedCoachId === coach.id;

            return (
              <article
                key={coach.id}
                className="flex flex-col items-stretch gap-0 border-b border-border-subtle p-0 last:border-b-0"
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  className="flex cursor-pointer items-center gap-7 px-[18px] py-[14px] hover:bg-[var(--bg-sidebar)] max-[1024px]:flex-wrap max-[1024px]:gap-x-6 max-[1024px]:gap-y-4 max-md:flex-wrap max-md:gap-[14px]"
                  onClick={() => toggleCoachExpanded(coach.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      toggleCoachExpanded(coach.id);
                    }
                  }}
                >
                  <div className="flex w-[240px] shrink-0 items-start gap-3 max-[1024px]:w-[220px] max-md:w-full">
                    <div className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-full border-0 bg-[#eaf2ff] text-[12.5px] font-semibold text-[#0b66e4]">
                      {coach.avatarUrl ? (
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name}
                          className="block h-full w-full object-cover"
                        />
                      ) : (
                        <span>{getInitials(coach.name)}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="m-0 text-[14px] font-semibold leading-[1.45] text-text-primary">
                        {coach.name}
                      </h2>
                      <p className="mt-[2px] mb-0 text-[11px] font-normal leading-[1.45] text-text-muted">
                        {coach.yearsOfExperience} yrs exp
                      </p>
                    </div>
                  </div>

                  <div className="flex w-[210px] min-w-0 shrink-0 flex-col gap-[3px] max-[1024px]:w-[220px] max-md:w-full">
                    <span className="text-[11px] text-text-muted">Email</span>
                    <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                      {coach.email || '—'}
                    </span>
                  </div>

                  <div className="flex w-[300px] min-w-0 shrink-0 flex-col gap-[3px] max-[1024px]:w-[220px] max-md:w-full">
                    <span className="text-[11px] text-text-muted">
                      Headline / Affiliation
                    </span>
                    <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                      {coach.affiliation}
                    </span>
                  </div>

                  <div className="ml-auto inline-flex shrink-0 items-center gap-3 max-md:w-full max-md:justify-between">
                    <button
                      type="button"
                      className={btnSecondarySmCls}
                      onClick={(event) => {
                        event.stopPropagation();
                        openCoachProfile(coach);
                      }}
                    >
                      View Profile
                    </button>
                    <span
                      className={`inline-flex shrink-0 items-center justify-center text-text-muted transition-transform duration-150 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown size={16} strokeWidth={1.75} />
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="flex flex-col gap-[14px] border-t border-border-subtle bg-[var(--bg-sidebar)] pt-[14px] pr-[18px] pb-4 pl-[68px] max-md:px-4 max-md:pt-[14px] max-md:pb-4">
                    <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                      <span className="text-[11px] text-text-muted">About</span>
                      <p className="m-0 text-[12.5px] font-medium leading-normal text-text-primary">
                        {coach.about}
                      </p>
                    </div>

                    {(coach.goodFitWhen.length > 0 ||
                      coach.expertise.length > 0) && (
                      <div className="grid grid-cols-2 gap-x-7 gap-y-[14px] max-md:grid-cols-1">
                        {coach.goodFitWhen.length > 0 && (
                          <div className="flex min-w-0 flex-col gap-[6px]">
                            <span className="text-[11px] text-text-muted">
                              A good fit when
                            </span>
                            <div className="flex flex-wrap gap-[6px]">
                              {coach.goodFitWhen.map((item) => (
                                <span
                                  key={item}
                                  className="inline-flex items-center rounded-full border-0 bg-white px-[11px] py-[5px] text-[12px] font-medium text-text-primary"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {coach.expertise.length > 0 && (
                          <div className="flex min-w-0 flex-col gap-[6px]">
                            <span className="text-[11px] text-text-muted">
                              Expertise
                            </span>
                            <div className="flex flex-wrap gap-[6px]">
                              {coach.expertise.map((item) => (
                                <span
                                  key={item}
                                  className="inline-flex items-center rounded-full border-0 bg-white px-[11px] py-[5px] text-[12px] font-medium text-text-primary"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
