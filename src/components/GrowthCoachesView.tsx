import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Upload, User, X } from 'lucide-react';
import type { GrowthCoach } from '../types';
import { DynamicStringList } from './DynamicStringList';
import { SearchInput } from './SearchInput';
import { SlideDrawer } from './SlideDrawer';

interface GrowthCoachesViewProps {
  coaches: GrowthCoach[];
  onCreateCoach: (coach: Omit<GrowthCoach, 'id'>) => void;
}

const INITIAL_GOOD_FIT = ['', '', ''];
const INITIAL_EXPERTISE = ['', '', ''];

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function GrowthCoachesView({
  coaches,
  onCreateCoach,
}: GrowthCoachesViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('Growth coach');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [about, setAbout] = useState('');
  const [goodFitWhen, setGoodFitWhen] = useState<string[]>(INITIAL_GOOD_FIT);
  const [expertise, setExpertise] = useState<string[]>(INITIAL_EXPERTISE);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setAvatarUrl(undefined);
    setName('');
    setTitle('Growth coach');
    setYearsOfExperience('');
    setAffiliation('');
    setAbout('');
    setGoodFitWhen(['', '', '']);
    setExpertise(['', '', '']);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openDrawer = () => {
    resetForm();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setError('');
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file for the profile photo.');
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

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedTitle = title.trim() || 'Growth coach';
    const parsedYears = Number(yearsOfExperience);
    const trimmedAffiliation = affiliation.trim();
    const trimmedAbout = about.trim();

    if (!trimmedName) {
      setError('Please enter the growth coach name.');
      return;
    }

    if (!yearsOfExperience || Number.isNaN(parsedYears) || parsedYears < 0) {
      setError('Please enter valid years of experience.');
      return;
    }

    if (!trimmedAffiliation) {
      setError('Please enter the coach headline or affiliation.');
      return;
    }

    if (!trimmedAbout) {
      setError('Please enter a short bio in About.');
      return;
    }

    onCreateCoach({
      name: trimmedName,
      title: trimmedTitle,
      yearsOfExperience: parsedYears,
      affiliation: trimmedAffiliation,
      about: trimmedAbout,
      avatarUrl,
      goodFitWhen: goodFitWhen.map((item) => item.trim()).filter(Boolean),
      expertise: expertise.map((item) => item.trim()).filter(Boolean),
    });

    closeDrawer();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCoaches = normalizedQuery
    ? coaches.filter((coach) =>
        [coach.name, coach.title, coach.affiliation, coach.about].some(
          (field) => field.toLowerCase().includes(normalizedQuery),
        ),
      )
    : coaches;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Growth Coaches</h1>
          <p className="page-subtitle">
            Browse active growth coaches or add a new coach profile.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="coaches-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search coaches by name, role, or bio..."
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openDrawer}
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
          visibleCoaches.map((coach) => (
            <article key={coach.id} className="list-row coach-row">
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
                    {coach.title} | {coach.yearsOfExperience} years of experience
                  </p>
                  <p className="coach-affiliation">{coach.affiliation}</p>
                </div>
              </div>

              <div className="coach-about">
                <span className="meta-label">About</span>
                <p className="coach-about-text">{coach.about}</p>
              </div>
            </article>
          ))
        )}
      </div>

      <SlideDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        side="right"
        title="Create Growth Coach"
        subtitle="Add profile details, fit criteria, and areas of expertise."
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeDrawer}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-coach-form"
              className="btn btn-primary"
            >
              Create Coach
            </button>
          </>
        }
      >
        <form
          id="create-coach-form"
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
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
                <span className="form-hint">PNG, JPG or WEBP</span>
              </div>
            </div>
          </div>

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

          <div className="form-row-2">
            <div className="form-field">
              <label className="form-label" htmlFor="coach-role">
                Role
              </label>
              <input
                id="coach-role"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Growth coach"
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
            <label className="form-label" htmlFor="coach-about">
              About
            </label>
            <textarea
              id="coach-about"
              className="form-textarea"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Has led market entry programmes across India, Bangladesh and Sri Lanka."
            />
          </div>

          <DynamicStringList
            label="A good fit when"
            items={goodFitWhen}
            onChange={setGoodFitWhen}
            placeholder="e.g. Based in South Asia"
            addLabel="Add fit item"
          />

          <DynamicStringList
            label="Expertise"
            items={expertise}
            onChange={setExpertise}
            placeholder="e.g. South Asia market entry"
            addLabel="Add expertise"
          />

          {error && <p className="form-error">{error}</p>}
        </form>
      </SlideDrawer>
    </section>
  );
}
