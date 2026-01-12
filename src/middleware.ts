import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/collection/:path*',
    '/cards/:path*',
    '/listings/:path*',
    '/sales/:path*',
    '/settings/:path*',
  ],
}
