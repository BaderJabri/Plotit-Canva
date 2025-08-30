import { auth } from "@canva/user";

export const checkAuthenticationStatus = async () => {
  /*check if user have Google ID in local storage*/
  const uid = localStorage.getItem("u-id");
  const token = await auth.getCanvaUserToken();

  try {
    const res = await fetch(`${BACKEND_HOST}/api/authentication/status`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uid,
      }),
      method: "POST",
    });

    const body = await res.json();

    if (body?.isAuthenticated) {
      return {
        user: body.user,
        status: "authenticated",
        canvaId: body.canvaId,
      };
    } else {
      return { user: null, status: "not_authenticated", canvaId: body.canvaId };
    }
  } catch (error) {
    return { status: "error", user: null };
  }
};
