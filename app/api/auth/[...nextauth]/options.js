import "server-only";

import FacebookProvider from "next-auth/providers/facebook";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";

export const authOptions = {
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      authorization: {
        url: "https://www.facebook.com/v20.0/dialog/oauth",
        params: {
          display: "page",
          config_id: process.env.FACEBOOK_CONFIGURATION_ID, 
          response_type: "code",
          scope: "public_profile", 
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account.provider === "facebook") {
        await connectDB();
        const userAccessToken = account.access_token;
        const facebookUserId = account.providerAccountId;
        let connectedPagesData = [];

        try {
          const fbPagesUrl = `https://graph.facebook.com/v20.0/me/accounts?access_token=${userAccessToken}`;
          const response = await fetch(fbPagesUrl);
          const data = await response.json();

          if (data && data.data) {
            connectedPagesData = data.data.map(page => ({
              pageId: page.id,
              pageName: page.name,
              pageAccessToken: page.access_token,
              isActive: true
            }));
          }
        } catch (error) {
          console.error("Error fetching Meta assets:", error);
        }

        await User.findOneAndUpdate(
          { email: user.email },
          {
            $set: {
              name: user.name,
              avatar: user.image,
              "facebook.userId": facebookUserId,
              "facebook.userAccessToken": userAccessToken,
              "facebook.connectedPages": connectedPagesData
            }
          },
          { upsert: true, new: true }
        );
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
};