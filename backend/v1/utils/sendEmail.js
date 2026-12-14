import fetch from "node-fetch";

const sendEmailWithBrevo = async (userEmail, subject, htmlContent) => {
    const brevoApiKey = process.env.BREVO_API_KEY;

    if (!brevoApiKey) {
        throw new Error("BREVO_API_KEY is missing in your .env file!");
    }

    const emailPayload = {
        // IMPORTANT: The sender email must be verified in your Brevo account
        sender: { 
            name: process.env.BREVO_FROM_NAME || "Gov Chatbot Portal", 
            email: process.env.BREVO_FROM_EMAIL || "njagan9381@gmail.com" 
        }, 
        to: [{ email: userEmail }],
        subject: subject,
        htmlContent: htmlContent
    };

    try {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": brevoApiKey,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(emailPayload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("Brevo API Error:", errorData);
            throw new Error(`Failed to send email: ${errorData.message || 'Unknown error'}`);
        }

        const data = await response.json();
        console.log(`✅ Email sent successfully to ${userEmail} via Brevo! MessageId: ${data.messageId}`);
        
    } catch (error) {
        console.error("❌ Failed to send email via Brevo:", error);
        throw error;
    }
};

export default sendEmailWithBrevo;
