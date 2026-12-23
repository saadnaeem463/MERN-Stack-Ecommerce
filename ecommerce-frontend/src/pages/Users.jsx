import { deleteUser, getUsers } from '@/services/service'
import { useEffect, useState } from 'react'
import { Trash2, Mail, MapPin, Users as UsersIcon } from 'lucide-react'
import { Header } from '../components/Header'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getUsers()
        setUsers(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.log(error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  async function handleDelete(userId) {
    const prevUsers = users
    setUsers((current) => current.filter((u) => u._id !== userId)) // optimistic removal

    try {
      await deleteUser(userId)
    } catch (error) {
      console.log(error)
      setUsers(prevUsers) // roll back if the backend call fails
    }
  }

  return (
    <>
      <Header cart={{ quantity: 0 }} />
      <main className="market-page px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b27035]">Market Hall operations</p>
              <h1 className="mt-2 font-display text-4xl leading-none text-[#16352c] sm:text-5xl">People in the hall.</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">
                Review active member accounts and remove access when an account needs to be taken down.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="mt-10 text-center text-stone-500">Loading users...</p>
          ) : (
            <div className="mt-8 overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-[0_12px_36px_rgba(71,57,35,0.05)]">
              <div className="flex items-center justify-between border-b border-stone-100 px-6 py-5">
                <div>
                  <h2 className="font-display text-3xl text-[#16352c]">Member accounts</h2>
                  <p className="mt-1 text-sm text-stone-500">{users.length} active {users.length === 1 ? 'account' : 'accounts'} in Market Hall.</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dce7d7] text-[#315443]">
                  <UsersIcon className="h-5 w-5" />
                </span>
              </div>

              {users.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dce7d7] text-[#315443]">
                    <UsersIcon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl text-[#16352c]">No users left to review</h2>
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {users.map((user) => {
                    const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
                    const fullName = `${user.firstName} ${user.lastName || ''}`.trim()

                    return (
                      <article key={user._id} className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dce7d7] text-sm font-bold text-[#315443]">
                          {initials || '?'}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-bold text-[#16352c]">{fullName}</h3>
                            {user.role && (
                              <span className="rounded-full bg-[#f7f3ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8f552c]">
                                {user.role}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex items-center gap-1.5 text-sm text-stone-500">
                            <Mail size={14} className="shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.address && (
                            <div className="mt-1 flex items-start gap-1.5 text-sm text-stone-500">
                              <MapPin size={14} className="mt-0.5 shrink-0" />
                              <span>
                                {[user.address.houseNo, user.address.street, user.address.city]
                                  .filter(Boolean)
                                  .join(', ')}
                              </span>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDelete(user._id)}
                          className="flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-[#a4472f] transition hover:bg-[#fff0ec]"
                        >
                          <Trash2 size={14} /> Remove user
                        </button>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default Users
