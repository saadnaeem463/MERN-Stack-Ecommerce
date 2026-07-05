import { Header } from "@/components/Header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {postLoginUser } from "@/services/service"
import { useState } from "react"
import { useNavigate } from "react-router"

const Login = () => {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors,setError]=useState([])
  const navigate = useNavigate()

  const handelSubmit = async (e) => {
    e.preventDefault()

    const user = {
      email,
      password
    }

    try{
      const userr = await postLoginUser(user)

      localStorage.setItem('ecommerceUser', JSON.stringify({
        user : userr.user,
        role: userr.user?.role || 'user'
      }))

      
      setEmail('')
      setPassword('')
      console.log(userr)
      navigate('/')
    }catch(error){
  if (Array.isArray(error.errors)) {
    setError(error.errors)
}
    }

  }

  return (
    <>
    <Header cart={[]} />

    <main className="min-h-screen flex items-center justify-center pt-20 px-4">
      <div className="w-full max-w-sm">
        {errors.length > 0 && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-red-700 text-center">
            {errors.map((error, index) => (
              <p key={index} className="text-sm">
                {error.msg}
              </p>
            ))}
          </div>
        )}

        <Card className="w-full">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>
        <CardAction>
          <Button variant="link">Sign Up</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form onSubmit={handelSubmit}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                onChange={(e) => { setEmail(e.target.value) }}
                value={email}
                name='email'
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <a
                  href="#"
                  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </a>
              </div>
              <Input
                onChange={(e) => { setPassword(e.target.value) }}
                value={password}
                id="password"
                type="password"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full mt-6">
            Login
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
      </CardFooter>
    </Card>
      </div>
    </main>
    </>
  )
}

export default Login