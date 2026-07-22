import { deleteUser, getUsers } from '@/services/service'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Mail, MapPin } from 'lucide-react'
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

  if (loading) {
    return <p className="p-6 text-center text-muted-foreground">Loading users…</p>
  }

  return (
    <>
      <Header cart={[]} />
      <div className="mx-auto max-w-5xl p-6 pt-28">
        <h1 className="mb-6 text-2xl font-semibold">Users</h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => {
            const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase()
            const fullName = `${user.firstName} ${user.lastName || ""}`.trim()

            return (
              <Card key={user._id}>
                <CardHeader className="flex flex-row items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{initials || "?"}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{fullName}</p>
                    {user.role && (
                      <Badge variant="secondary" className="mt-1 capitalize">
                        {user.role}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.address && (
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="mt-0.5 shrink-0" />
                      <span>
                        {[user.address.houseNo, user.address.street, user.address.city]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}

                  <Button
                    variant="destructive"
                    size="sm"
                    className="mt-3 w-full gap-2"
                    onClick={() => handleDelete(user._id)}
                  >
                    <Trash2 size={14} /> Remove user
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {users.length === 0 && (
          <p className="text-center text-muted-foreground">No users found.</p>
        )}
      </div>
    </>
  )
}

export default Users