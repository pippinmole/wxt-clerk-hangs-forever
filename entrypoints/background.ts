import { createClerkClient } from "@clerk/chrome-extension/background";

const publishableKey = import.meta.env.WXT_CLERK_PUBLISHABLE_KEY;

// Use `createClerkClient()` to create a new Clerk instance
// and use `getToken()` to get a fresh token for the user
async function getToken() {
  if (!publishableKey) {
    throw new Error(
      "Please add the WXT_CLERK_PUBLISHABLE_KEY to the .env.development file",
    );
  }

  const clerk = await createClerkClient({
    publishableKey,
  });

  // If there is no valid session, then return null. Otherwise proceed.
  if (!clerk.session) {
    return null;
  }

  // Return the user's session
  return await clerk.session?.getToken();
}

export default defineBackground(() => {
  console.log("Hello background!", { id: browser.runtime.id });

  browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // This example sends the token back to the content script
    // but you could also use the token to perform actions on behalf of the user
    getToken()
      .then((token) => sendResponse({ token }))
      .catch((error) => {
        console.error(
          "[Background service worker] Error:",
          JSON.stringify(error),
        );
        // If there is no token then send a null response
        sendResponse({ token: null });
      });
    return true; // REQUIRED: Indicates that the listener responds asynchronously.
  });
});
