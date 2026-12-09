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

  if (isWizardOpen) {
    return (
      <section>
        <div className="page-header">
          <div>
            <div className="page-title-row">
              <button
                type="button"
                className="back-chevron-btn"
                onClick={closeWizard}
                aria-label="Back to Growth Coaches"
                title="Back to Growth Coaches"
              >
                <ChevronLeft size={23} strokeWidth={1.75} />
              </button>
              <h1 className="page-title">
                {isCreateMode ? 'Create Growth Coach' : selectedCoach.name}
              </h1>
              {!isCreateMode &&
                selectedCoach &&
                selectedCoach.status === 'deactivated' && (
                  <span className="coach-header-deactivated-pill">
                    Account deactivated
                  </span>
                )}
            </div>
          </div>

          {!isCreateMode && selectedCoach && (
            <div className="page-header-actions">
              {selectedCoach.status === 'deactivated' ? (
                confirmStatusAction === 'active' ? (
                  <div className="coach-header-action-group">
                    <button
                      type="button"
                      className={`btn btn-primary ${loadingAction === 'reactivate' ? 'is-loading' : ''}`}
                      disabled={loadingAction !== null}
                      onClick={() => handleConfirmStatusChange('active')}
                    >
                      {loadingAction === 'reactivate' ? (
                        <>
                          <Loader2
                            size={14}
                            strokeWidth={2}
                            className="btn-spinner"
                          />
                          Reactivating...
                        </>
                      ) : (
                        'Confirm Reactivate'
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={loadingAction !== null}
                      onClick={() => setConfirmStatusAction(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={loadingAction !== null}
                    title="Restore Coach Dashboard login access for this growth coach."
                    onClick={() => setConfirmStatusAction('active')}
                  >
                    <RotateCcw size={14} strokeWidth={1.85} />
                    Reactivate Account
                  </button>
                )
              ) : confirmStatusAction === 'deactivated' ? (
                <div className="coach-header-action-group">
                  <button
                    type="button"
                    className={`btn btn-danger ${loadingAction === 'deactivate' ? 'is-loading' : ''}`}
                    disabled={loadingAction !== null}
                    onClick={() => handleConfirmStatusChange('deactivated')}
                  >
                    {loadingAction === 'deactivate' ? (
                      <>
                        <Loader2
                          size={14}
                          strokeWidth={2}
                          className="btn-spinner"
                        />
                        Deactivating...
                      </>
                    ) : (
                      'Confirm Deactivate'
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={loadingAction !== null}
                    onClick={() => setConfirmStatusAction(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger"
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
          className="surface-card coach-wizard-card"
          onSubmit={handleFormSubmit}
          noValidate
        >
          <div
            className="coach-wizard-stepper"
            aria-label="Growth coach onboarding steps"
          >
            <div
              aria-current={step === 1 ? 'step' : undefined}
              className={`coach-wizard-step ${step === 1 ? 'active' : 'completed'}`}
            >
              <span className="coach-wizard-step-badge" aria-hidden="true">
                {step === 2 ? <Check size={14} strokeWidth={2.5} /> : '1'}
              </span>
              <span className="coach-wizard-step-text">
                <span className="coach-wizard-step-title">Coach Profile</span>
                <span className="coach-wizard-step-desc">
                  Photo, role, experience &amp; bio
                </span>
              </span>
            </div>

            <div
              className={`coach-wizard-connector ${step === 2 ? 'completed' : ''}`}
              aria-hidden="true"
            />

            <div
              aria-current={step === 2 ? 'step' : undefined}
              className={`coach-wizard-step ${step === 2 ? 'active' : ''}`}
            >
              <span className="coach-wizard-step-badge" aria-hidden="true">
                2
              </span>
              <span className="coach-wizard-step-text">
                <span className="coach-wizard-step-title">
                  Fit &amp; Expertise
                </span>
                <span className="coach-wizard-step-desc">
                  Matching criteria, expertise &amp; password setup
                </span>
              </span>
            </div>
          </div>

          <div className="coach-wizard-body">
            {step === 1 ? (
              <div className="coach-wizard-fields">
                <div className="form-field">
                  <label className="form-label">Profile Photo</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ display: 'none' }}
                  />
                  <div className="profile-upload-row">
                    <div className="profile-upload-preview">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Profile preview"
                          className="coach-avatar-img"
                        />
                      ) : (
                        <User size={20} strokeWidth={1.6} color="#71717a" />
                      )}
                    </div>
                    <div className="profile-upload-actions">
                      <div className="profile-upload-buttons">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload size={13} strokeWidth={1.75} />
                          {avatarUrl ? 'Change photo' : 'Upload profile'}
                        </button>
                        {avatarUrl && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={removeAvatar}
                          >
                            <X size={13} strokeWidth={1.75} />
                            Remove
                          </button>
                        )}
                      </div>
                      <span className="form-hint">
                        PNG, JPG or WEBP (max 2 MB)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="coach-wizard-profile-grid">
                  <div className="coach-wizard-profile-left">
                    <div className="form-field">
                      <label className="form-label" htmlFor="coach-name">
                        Name
                      </label>
                      <input
                        id="coach-name"
                        type="text"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Priya Raman"
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="coach-affiliation">
                        Headline / Affiliation
                      </label>
                      <input
                        id="coach-affiliation"
                        type="text"
                        className="form-input"
                        value={affiliation}
                        onChange={(e) => setAffiliation(e.target.value)}
                        placeholder="Partner, South Asia growth"
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="coach-years">
                        Years of experience
                      </label>
                      <input
                        id="coach-years"
                        type="number"
                        min="0"
                        className="form-input"
                        value={yearsOfExperience}
                        onChange={(e) => setYearsOfExperience(e.target.value)}
                        placeholder="14"
                      />
                    </div>
                  </div>

                  <div className="form-field coach-wizard-profile-about">
                    <label className="form-label" htmlFor="coach-about">
                      About
                    </label>
                    <textarea
                      id="coach-about"
                      className="form-textarea"
                      maxLength={MAX_ABOUT_CHARS}
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                      placeholder="Has led market entry programmes across India, Bangladesh and Sri Lanka."
                    />
                    <span className="form-hint">
                      Maximum {MAX_ABOUT_CHARS} characters ({about.length}/
                      {MAX_ABOUT_CHARS})
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="coach-wizard-fields">
                <div className="coach-wizard-lists">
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

                <hr className="plan-divider" />

                <div className="coach-account-setup-layout">
                  <div className="coach-credentials-col">
                    <div className="form-field">
                      <label className="form-label" htmlFor="coach-email">
                        Coach Email ID
                      </label>
                      <div className="coach-input-wrap">
                        <Mail
                          size={15}
                          strokeWidth={1.75}
                          className="coach-input-icon"
                        />
                        <input
                          id="coach-email"
                          type="email"
                          className="form-input coach-input-with-icon"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="coach@frostatlas.io"
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <div className="coach-password-label-row">
                        <label
                          className="form-label"
                          htmlFor="coach-password-setup"
                        >
                          Password setup
                        </label>
                        <button
                          type="button"
                          className="coach-suggest-password-btn"
                          onClick={handleSuggestStrongPassword}
                        >
                          <KeyRound size={12} strokeWidth={1.85} />
                          <span>Suggest strong password</span>
                        </button>
                      </div>
                      <div className="coach-input-wrap">
                        <Lock
                          size={15}
                          strokeWidth={1.75}
                          className="coach-input-icon"
                        />
                        <input
                          id="coach-password-setup"
                          type={showPassword ? 'text' : 'password'}
                          className="form-input coach-input-with-icon coach-input-with-toggle"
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
                          className="coach-password-toggle"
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

                  <div className="coach-mail-box-col">
                    {isCreateMode ? (
                      <div className="coach-password-setup-card coach-mail-box-card">
                        <span
                          className="coach-password-setup-icon"
                          aria-hidden="true"
                        >
                          <Mail size={16} strokeWidth={1.85} />
                        </span>
                        <div className="coach-password-setup-copy">
                          <span className="coach-password-setup-title">
                            Password reset &amp; setup email action
                          </span>
                          <p className="coach-password-setup-desc">
                            {passwordSetup.trim()
                              ? `Coach login password will be set directly for ${email.trim() || 'this coach'} upon creating the profile.`
                              : `After creating this profile, a password setup email will be sent to ${email.trim() || 'the coach email address'} so the growth coach can set their own password and sign in.`}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="coach-password-setup-card coach-mail-box-card">
                        <span
                          className="coach-password-setup-icon"
                          aria-hidden="true"
                        >
                          <Mail size={16} strokeWidth={1.85} />
                        </span>
                        <div className="coach-password-setup-copy">
                          <span className="coach-password-setup-title">
                            Password reset action
                          </span>
                          <p className="coach-password-setup-desc">
                            {resetSentEmail
                              ? `Password reset email sent to ${resetSentEmail}.`
                              : selectedCoach.passwordSetupStatus === 'pending'
                                ? `Password setup link is pending for ${selectedCoach.email || 'this coach'}.`
                                : `Send a password reset email to ${email.trim() || selectedCoach.email || 'this coach'} if they forgot their password.`}
                          </p>
                          <div className="coach-card-action-row">
                            <button
                              type="button"
                              className={`btn btn-secondary btn-sm ${loadingAction === 'reset-email' ? 'is-loading' : ''}`}
                              disabled={loadingAction !== null}
                              onClick={handleSendPasswordReset}
                            >
                              {loadingAction === 'reset-email' ? (
                                <>
                                  <Loader2
                                    size={13}
                                    strokeWidth={2}
                                    className="btn-spinner"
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

            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="coach-wizard-footer">
            <div className="coach-wizard-footer-left">
              {step === 2 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handlePreviousStep}
                >
                  <ChevronLeft size={15} strokeWidth={1.75} />
                  Back
                </button>
              )}
              <button
                type="button"
                className={step === 2 ? 'btn btn-ghost' : 'btn btn-secondary'}
                onClick={closeWizard}
              >
                Cancel
              </button>
            </div>

            <div className="coach-wizard-footer-right">
              {step === 1 ? (
                <button
                  key="wizard-next-btn"
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNextStep}
                >
                  Next
                  <ChevronRight size={15} strokeWidth={1.75} />
                </button>
              ) : isCreateMode ? (
                <button
                  key="wizard-submit-btn"
                  type="button"
                  className={`btn btn-primary ${loadingAction === 'create' ? 'is-loading' : ''}`}
                  disabled={loadingAction !== null}
                  onClick={handleCreateSubmit}
                >
                  {loadingAction === 'create' ? (
                    <>
                      <Loader2
                        size={15}
                        strokeWidth={2}
                        className="btn-spinner"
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
                  className="btn btn-primary"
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Growth Coaches</h1>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="coaches-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search coaches by name, email, role..."
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openWizard}
          >
            <Plus size={15} strokeWidth={2} />
            Create Growth Coach
          </button>
        </div>
      </div>

      <div className="list-card">
        {visibleCoaches.length === 0 ? (
          <div className="empty-state">
            {coaches.length === 0
              ? 'No growth coaches added yet.'
              : 'No matching growth coaches found.'}
          </div>
        ) : (
          visibleCoaches.map((coach) => {
            const isExpanded = expandedCoachId === coach.id;

            return (
              <article key={coach.id} className="list-row coach-row">
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  className="coach-row-summary"
                  onClick={() => toggleCoachExpanded(coach.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      toggleCoachExpanded(coach.id);
                    }
                  }}
                >
                  <div className="coach-identity">
                    <div className="coach-avatar">
                      {coach.avatarUrl ? (
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name}
                          className="coach-avatar-img"
                        />
                      ) : (
                        <span>{getInitials(coach.name)}</span>
                      )}
                    </div>
                    <div className="coach-identity-text">
                      <h2 className="coach-name">{coach.name}</h2>
                      <p className="coach-meta">
                        {coach.yearsOfExperience} yrs exp
                      </p>
                    </div>
                  </div>

                  <div className="coach-email-section">
                    <span className="meta-label">Email</span>
                    <span className="coach-headline-value">
                      {coach.email || '—'}
                    </span>
                  </div>

                  <div className="coach-headline-section">
                    <span className="meta-label">Headline / Affiliation</span>
                    <span className="coach-headline-value">
                      {coach.affiliation}
                    </span>
                  </div>

                  <div className="coach-row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        openCoachProfile(coach);
                      }}
                    >
                      View Profile
                    </button>
                    <span
                      className={`coach-expand-chevron ${isExpanded ? 'open' : ''}`}
                      aria-hidden="true"
                    >
                      <ChevronDown size={16} strokeWidth={1.75} />
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="coach-row-expanded">
                    <div className="coach-about">
                      <span className="meta-label">About</span>
                      <p className="coach-about-text">{coach.about}</p>
                    </div>

                    {(coach.goodFitWhen.length > 0 ||
                      coach.expertise.length > 0) && (
                        <div className="coach-expanded-meta-grid">
                          {coach.goodFitWhen.length > 0 && (
                            <div className="coach-expanded-block">
                              <span className="meta-label">A good fit when</span>
                              <div className="coach-expertise-tags">
                                {coach.goodFitWhen.map((item) => (
                                  <span key={item} className="agent-name-tag">
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {coach.expertise.length > 0 && (
                            <div className="coach-expanded-block">
                              <span className="meta-label">Expertise</span>
                              <div className="coach-expertise-tags">
                                {coach.expertise.map((item) => (
                                  <span key={item} className="agent-name-tag">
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
