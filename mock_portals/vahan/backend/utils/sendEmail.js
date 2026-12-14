// utils/sendEmail.js
const sendEmail = async (to, subject, text) => {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        sender: {
          name: process.env.BREVO_FROM_NAME || "Gov Chatbot",
          email: process.env.BREVO_FROM_EMAIL || "njagan9381@gmail.com"
        },
        to: [{ email: to }],
        subject: subject,
        htmlContent: `<p>${text}</p>`,
        textContent: text
      })
    });

    if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData);
    }

    console.log("✅ Email sent successfully via Brevo REST API.");

  } catch (error) {
    console.log("❌ Brevo email failed");
    console.log("Message:", error.message);

    if (error.response && error.response.body) {
      console.log("➡️ Brevo Response Body:");
      console.log(JSON.stringify(error.response.body, null, 2));
    }
  }
};

module.exports = sendEmail;
