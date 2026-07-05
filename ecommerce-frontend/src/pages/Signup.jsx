import { Header } from '../components/Header'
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
import { postRegisterUser } from "@/services/service"
import { useState } from "react"
import { useNavigate } from 'react-router'

const Signup = () => {

  const navigate=useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [houseNo, setHouseNo] = useState('')
  const [streetNo, setStreetNo] = useState('')
  const [city, setCity] = useState('')
  const [errors, setErrors] = useState([])

  const handelSubmit = async (e) => {
    e.preventDefault()
    setErrors([])

    const user = {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      houseNo,
      streetNo,
      city,
    }

    try {
      const userr = await postRegisterUser(user)
      console.log(userr)
      setFirstName('')
      setLastName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setHouseNo('')
      setStreetNo('')
      setCity('')
      navigate('/login')
    } catch (error) {
      if (Array.isArray(error.errors)) {
        setErrors(error.errors)
      } else if (error.message) {
        setErrors([{ msg: error.message }])
      } else {
        setErrors([{ msg: 'Signup failed. Please try again.' }])
      }
    }
  }
  return (

    <>
      <Header cart={[]}/>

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
          <CardTitle>Register your account</CardTitle>
          <CardDescription>
            Enter your email 
          </CardDescription>
          <CardAction>
            <Button variant="link">Sign Up</Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form onSubmit={handelSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  onChange={(e) => {
                    setFirstName(e.target.value)
                  }}
                  value={firstName}
                  name="firstName"
                  placeholder="John"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  onChange={(e) => {
                    setLastName(e.target.value)
                  }}
                  value={lastName}
                  name="lastName"
                  placeholder="Dave"
                />
              </div>  
                
                <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  onChange={(e)=>{setEmail(e.target.value)}}
                  value={email}
                  name='email'
                  placeholder="john@example.com"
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
                <Input onChange={(e)=>{setPassword(e.target.value)}}
                value={password}
                id="password" type="password" required />
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input onChange={(e)=>{setConfirmPassword(e.target.value)}}
                value={confirmPassword}
                id="confirmPassword" name="confirmPassword" type="password" required />
              </div>

              <div className="grid gap-2">
                <Label className='mb-1 font-bold' htmlFor="password">Address :</Label>
                    <div className="grid gap-2">
                    <Label htmlFor="email">House No</Label>
                    <Input onChange={(e)=>{setHouseNo(e.target.value)}}
                    value={houseNo}
                      name='houseNo'
                      placeholder="A-128"
                      required
                    />
                  </div>
                  
                    <div className="grid gap-2">
                    <Label htmlFor="email">Street No</Label>
                    <Input onChange={(e)=>{setStreetNo(e.target.value)}}
                    value={streetNo}
                      name='streetNo'
                      placeholder="A-8"
                      required
                    />
                  </div>
                  
                    <div className="grid gap-2">
                    <Label htmlFor="email">City</Label>
                    <Input onChange={(e)=>{setCity(e.target.value)}}
                    value={city}
                      name='city'
                      placeholder="Karachi"
                      required
                    />
                  </div>
              </div>
            </div>
          <Button type="submit" className="w-full" >
            Signup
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


export default Signup
