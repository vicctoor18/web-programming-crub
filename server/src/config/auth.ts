import type { ExpressAuthConfig } from '@auth/express';
import Credentials from '@auth/express/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { env } from './env.js';
import { prisma } from './prisma.js';

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const authConfig: ExpressAuthConfig = {
  adapter: PrismaAdapter(prisma),
  secret: env.authSecret,
  // The API runs behind the Vite proxy in development.
  trustHost: true,
  // The Credentials provider only works with JWT sessions (stored in an HttpOnly cookie).
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  ],
  callbacks: {
    // token.sub holds the user id; expose it to the client session.
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
    // Allow redirects back to the React app after sign-in / sign-out.
    redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (url.startsWith(env.clientUrl) || url.startsWith(baseUrl)) return url;
      return baseUrl;
    },
  },
};
