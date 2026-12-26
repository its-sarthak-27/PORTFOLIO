import { Resend } from "resend";


/* =========================================================
   HELPERS
========================================================= */

const clean = (value) => {
  return String(value ?? "").trim();
};


const escapeHtml = (value) => {
  return clean(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};


const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};


/* =========================================================
   CONTACT API
========================================================= */

export default async function handler(request, response) {

  /* =======================================================
     DEBUG - ONLY TRUE / FALSE, SECRET IS NOT PRINTED
  ======================================================= */

  console.log("\n====================================");
  console.log("CONTACT API REQUEST");
  console.log("====================================");

  console.log(
    "Method:",
    request.method
  );

  console.log(
    "RESEND configured:",
    !!process.env.RESEND_API_KEY
  );

  console.log(
    "CONTACT_EMAIL configured:",
    !!process.env.CONTACT_EMAIL
  );

  console.log("====================================\n");


  /* =======================================================
     METHOD CHECK
  ======================================================= */

  if (request.method !== "POST") {

    return response.status(405).json({
      success: false,
      message: "Method not allowed.",
    });

  }


  /* =======================================================
     ENVIRONMENT VARIABLES
  ======================================================= */

  const resendApiKey =
    process.env.RESEND_API_KEY;

  const contactEmail =
    process.env.CONTACT_EMAIL;


  if (!resendApiKey) {

    console.error(
      "[Contact API] RESEND_API_KEY is missing."
    );

    return response.status(500).json({
      success: false,
      message: "Email service is not configured.",
    });

  }


  if (!contactEmail) {

    console.error(
      "[Contact API] CONTACT_EMAIL is missing."
    );

    return response.status(500).json({
      success: false,
      message: "Contact email is not configured.",
    });

  }


  /* =======================================================
     REQUEST
  ======================================================= */

  try {

    const {
      name,
      email,
      subject,
      message,
    } = request.body ?? {};


    /* =====================================================
       CLEAN DATA
    ===================================================== */

    const cleanName =
      clean(name);

    const cleanEmail =
      clean(email);

    const cleanSubject =
      clean(subject);

    const cleanMessage =
      clean(message);


    /* =====================================================
       REQUIRED FIELDS
    ===================================================== */

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanSubject ||
      !cleanMessage
    ) {

      return response.status(400).json({
        success: false,
        message: "Please complete all fields.",
      });

    }


    /* =====================================================
       EMAIL VALIDATION
    ===================================================== */

    if (!isValidEmail(cleanEmail)) {

      return response.status(400).json({
        success: false,
        message:
          "Please enter a valid email address.",
      });

    }


    /* =====================================================
       LENGTH VALIDATION
    ===================================================== */

    if (cleanName.length > 100) {

      return response.status(400).json({
        success: false,
        message: "Name is too long.",
      });

    }


    if (cleanEmail.length > 254) {

      return response.status(400).json({
        success: false,
        message: "Email address is too long.",
      });

    }


    if (cleanSubject.length > 150) {

      return response.status(400).json({
        success: false,
        message: "Subject is too long.",
      });

    }


    if (cleanMessage.length > 1000) {

      return response.status(400).json({
        success: false,
        message:
          "Message cannot exceed 1000 characters.",
      });

    }


    /* =====================================================
       SAFE HTML
    ===================================================== */

    const safeName =
      escapeHtml(cleanName);

    const safeEmail =
      escapeHtml(cleanEmail);

    const safeSubject =
      escapeHtml(cleanSubject);

    const safeMessage =
      escapeHtml(cleanMessage)
        .replace(/\n/g, "<br />");


    /* =====================================================
       RESEND
    ===================================================== */

    const resend =
      new Resend(resendApiKey);


    console.log(
      "[Contact API] Sending email..."
    );


    const {
      data,
      error,
    } = await resend.emails.send({

      /*
       * Testing sender.
       *
       * Later, after verifying your own domain,
       * change this to:
       *
       * Portfolio <hello@yourdomain.com>
       */

      from:
        "Portfolio <onboarding@resend.dev>",


      /* YOUR INBOX */

      to: [
        contactEmail,
      ],


      /*
       * When you click Reply in your inbox,
       * reply goes to the person who submitted
       * the portfolio form.
       */

      replyTo:
        cleanEmail,


      subject:
        `Portfolio Contact — ${cleanSubject}`,


      /* ===================================================
         EMAIL HTML
      =================================================== */

      html: `
        <!DOCTYPE html>

        <html>

          <body
            style="
              margin: 0;
              padding: 0;
              background: #050712;
              font-family:
                Arial,
                Helvetica,
                sans-serif;
            "
          >

            <div
              style="
                padding: 40px 16px;
              "
            >

              <div
                style="
                  max-width: 620px;
                  margin: 0 auto;
                "
              >


                <!-- HEADER -->

                <div
                  style="
                    margin-bottom: 22px;
                  "
                >

                  <div
                    style="
                      margin-bottom: 10px;

                      color: #a855f7;

                      font-size: 11px;
                      font-weight: 700;

                      letter-spacing: 2px;
                    "
                  >
                    PORTFOLIO CONTACT
                  </div>


                  <h1
                    style="
                      margin: 0;

                      color: #f8fafc;

                      font-size: 26px;
                      line-height: 1.3;
                    "
                  >

                    You received a new message.

                  </h1>

                </div>



                <!-- CARD -->

                <div
                  style="
                    padding: 28px;

                    border:
                      1px solid #25283a;

                    border-radius: 18px;

                    background: #0b0e19;

                    color: #d9dce5;
                  "
                >


                  <!-- NAME -->

                  <div
                    style="
                      margin-bottom: 20px;
                    "
                  >

                    <div
                      style="
                        margin-bottom: 6px;

                        color: #717a90;

                        font-size: 10px;
                        font-weight: 700;

                        letter-spacing: 1.5px;
                      "
                    >
                      NAME
                    </div>


                    <div
                      style="
                        color: #ffffff;

                        font-size: 16px;
                        font-weight: 600;
                      "
                    >

                      ${safeName}

                    </div>

                  </div>



                  <!-- EMAIL -->

                  <div
                    style="
                      margin-bottom: 20px;
                    "
                  >

                    <div
                      style="
                        margin-bottom: 6px;

                        color: #717a90;

                        font-size: 10px;
                        font-weight: 700;

                        letter-spacing: 1.5px;
                      "
                    >
                      EMAIL
                    </div>


                    <a
                      href="mailto:${safeEmail}"

                      style="
                        color: #a855f7;

                        font-size: 14px;

                        text-decoration: none;
                      "
                    >

                      ${safeEmail}

                    </a>

                  </div>



                  <!-- SUBJECT -->

                  <div
                    style="
                      margin-bottom: 24px;
                    "
                  >

                    <div
                      style="
                        margin-bottom: 6px;

                        color: #717a90;

                        font-size: 10px;
                        font-weight: 700;

                        letter-spacing: 1.5px;
                      "
                    >
                      SUBJECT
                    </div>


                    <div
                      style="
                        color: #ffffff;

                        font-size: 15px;
                      "
                    >

                      ${safeSubject}

                    </div>

                  </div>



                  <!-- DIVIDER -->

                  <div
                    style="
                      height: 1px;

                      margin:
                        0 0 24px;

                      background: #24283a;
                    "
                  ></div>



                  <!-- MESSAGE -->

                  <div>

                    <div
                      style="
                        margin-bottom: 10px;

                        color: #717a90;

                        font-size: 10px;
                        font-weight: 700;

                        letter-spacing: 1.5px;
                      "
                    >
                      MESSAGE
                    </div>


                    <div
                      style="
                        color: #cbd0dc;

                        font-size: 14px;
                        line-height: 1.8;

                        word-break: break-word;
                      "
                    >

                      ${safeMessage}

                    </div>

                  </div>

                </div>



                <!-- FOOTER -->

                <div
                  style="
                    margin-top: 20px;

                    color: #596174;

                    font-size: 11px;
                    line-height: 1.6;

                    text-align: center;
                  "
                >

                  This message was sent through
                  your portfolio contact form.

                </div>


              </div>

            </div>

          </body>

        </html>
      `,
    });


    /* =====================================================
       RESEND ERROR
    ===================================================== */

    if (error) {

      console.error(
        "[Contact API] Resend error:",
        error
      );


      return response.status(500).json({
        success: false,

        message:
          error.message ||
          "Unable to send the message.",
      });

    }


    /* =====================================================
       SUCCESS
    ===================================================== */

    console.log(
      "[Contact API] Email sent successfully."
    );

    console.log(
      "[Contact API] Email ID:",
      data?.id
    );


    return response.status(200).json({

      success: true,

      message:
        "Message sent successfully.",

    });

  }


  /* =======================================================
     SERVER ERROR
  ======================================================= */

  catch (error) {

    console.error(
      "[Contact API] Unexpected error:",
      error
    );


    return response.status(500).json({

      success: false,

      message:
        "Something went wrong while sending the message.",

    });

  }

}