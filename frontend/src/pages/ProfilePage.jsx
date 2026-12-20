import { useAuth } from '../auth/useAuth.js'

const formatDate = (date) => {
  if (!date) return '—'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(date))
}

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <section className="profile-page">
      <div className="page-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>Profile</h1>
        <p className="muted-copy">Your student account information.</p>
      </div>
      <article className="profile-card">
        <div className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}</div>
        <div className="profile-details">
          <p className="eyebrow">STUDENT PROFILE</p>
          <h2>{user?.name}</h2>
          <p className="muted-copy">{user?.email}</p>
        </div>
        <dl className="profile-meta">
          <div>
            <dt>Full name</dt>
            <dd>{user?.name}</dd>
          </div>
          <div>
            <dt>Email address</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatDate(user?.createdAt)}</dd>
          </div>
        </dl>
      </article>
    </section>
  )
}
