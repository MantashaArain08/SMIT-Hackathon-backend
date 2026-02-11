import OpenAI from "openai";
import sql from "../configs/db.js";
import { clerkClient } from "@clerk/express";
import axios from "axios";
import FormData from "form-data";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
// import pdf from "pdf-parse/lib/pdf-parse.js";
import { createRequire } from "module";



const require = createRequire(import.meta.url);
const pdf = require("pdf-parse-new");



const AI = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});


//.............Generate Article ............
// export const generateArticle = async (req, res)=>{
//   try {
//     const { userId } = req.auth();
//     const { prompt, length } = req.body;
//     const plan = req.plan;
//     const free_usage = req.free_usage;

//     if (plan !== 'premium' && free_usage >= 10 ) {
//       return res.json({ success: false, message: "Limit reached. Upgrade to continue."})
//     }

//     const response = await AI.chat.completions.create({
//     model: "gemini-2.5-flash",
//     messages: [{ role: "user", content: prompt, }],
//     temperature: 0.7,
//     max_tokens: length,
// });

// const content = response.choices[0].message.content

// await sql` INSERT INTO creations (user_id, prompt, content, type) 
// VALUES (${userId}, ${prompt}, ${content}, 'article')`;

// if(plan !== 'premium'){
//   await clerkClient.users.updateUserMetadata(userId, {
//     privateMetadata: {
//       free_usage: free_usage + 1
//     }
//   })
// }

// res.json({ success: true, content})


//   } catch (error) {
//     console.log(error.message)
//     res.json({ success: false, message: error.message})
//   }
// }


//.............Generate Article (Full Markdown + Numbered Lists + Sections)...........
export const generateArticle = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt, lengthType } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage;

    if (plan !== "premium" && free_usage >= 30) {
      return res.json({
        success: false,
        message: "Limit reached. Upgrade to continue."
      });
    }

    let minWords = 500;
    let maxWords = 800;
    let label = "Short";

    if (lengthType === "medium") {
      minWords = 800;
      maxWords = 1200;
      label = "Medium";
    }

    if (lengthType === "long") {
      minWords = 1200;
      maxWords = 1800;
      label = "Long";
    }

    const fullPrompt = `
Write a ${label} article on the topic below in **Markdown format**. Follow these instructions STRICTLY:

- Use # for the main title at the top
- Use ## for each section heading
- Use ### for subheadings if necessary
- Use numbered lists (1., 2., 3.) for points instead of bullet points
- Use **bold** for important words and *italic* where appropriate
- Minimum ${minWords} words
- Maximum ${maxWords} words
- No unnecessary repetition
- Organize content into clear sections
- Provide examples or details for each section if applicable
- Ensure natural paragraphs and readable flow
- Do NOT include content outside Markdown structure

Topic:
${prompt}
    `.trim();

    // ---- Generate article ----
    const response = await AI.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: fullPrompt }],
      temperature: 0.7,
      max_tokens: 2100 
    });

    let content = response.choices[0].message.content?.trim() || "";

    const words = content.split(/\s+/);
    if (words.length > maxWords * 2) { 
      content = words.slice(0, maxWords).join(" ");
    }

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (
        ${userId},
        ${fullPrompt},  
        ${content},     
        'article'
      )
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: { free_usage: free_usage + 1 }
      });
    }

    res.json({
      success: true,
      content,
      prompt: fullPrompt
    });

  } catch (error) {
    console.log("AI error:", error);
    res.json({ success: false, message: error.message });
  }
};






// //...........Generate blog title...........
export const generateBlogTitle = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage;

    if (plan !== "premium" && free_usage >= 25) {
      return res.json({ success: false, message: "Limit reached. Upgrade to continue." });
    }

    const response = await AI.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [
        {
          role: "user",
          content: `
Generate a **detailed, professional blog title** based on this keyword and category:
"${prompt}"

Then generate **7 main headings** for the blog as numbered points (1, 2, 3...).  

Requirements:
- Blog title: minimum 6 words, maximum 12 words.
- Headings: clear, SEO-friendly, concise, each about 3–6 words.
- Number each heading: 1. 2. 3.
- Do not include any explanations or extra text.
- Format output like this exactly:

Blog Title: <Full Blog Title>
1. Heading One
2. Heading Two
3. Heading Three
4. Heading Four
5. Heading Five
6. Heading Six
7. Heading Seven
          `,
        },
      ],
      temperature: 0.7,
      max_tokens: 800, // increased to allow full content
    });

    const content = response?.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return res.json({ success: false, message: "AI returned empty title/headings" });
    }

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'blog-title')
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUserMetadata(userId, {
        privateMetadata: { free_usage: free_usage + 1 },
      });
    }

    res.json({ success: true, content });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};


// //..........Generate Blog Title .......
// export const generateBlogTitle = async (req, res)=>{
//   try {
//     const { userId } = req.auth();
//     const { prompt } = req.body;
//     const plan = req.plan;
//     const free_usage = req.free_usage;

//     if (plan !== 'premium' && free_usage >= 25 ) {
//       return res.json({ success: false, message: "Limit reached. Upgrade to continue."})
//     }

//     const response = await AI.chat.completions.create({
//     model: "gemini-2.5-flash",
//     messages: [{ role: "user", content: prompt, }],
//     temperature: 0.7,
//     max_tokens: 100,
// });

// const content = response.choices[0].message.content

// await sql` INSERT INTO creations (user_id, prompt, content, type) 
// VALUES (${userId}, ${prompt}, ${content}, 'blog-title')`;

// if(plan !== 'premium'){
//   await clerkClient.users.updateUserMetadata(userId, {
//     privateMetadata: {
//       free_usage: free_usage + 1
//     }
//   })
// }

// res.json({ success: true, content})


//   } catch (error) {
//     console.log(error.message)
//     res.json({ success: false, message: error.message})
//   }
// }




//..............Generate Image.........
export const generateImage = async (req, res)=>{
  try {
    const { userId } = req.auth();
    const { prompt, publish } = req.body;
    const plan = req.plan;

    if (plan !== 'premium') {
      return res.json({ success: false, message: "This feature in only available for permium subscriptions."})
    }

   const formData = new FormData();
   formData.append("prompt", prompt);
   const {data} = await axios.post("https://clipdrop-api.co/text-to-image/v1", formData, {
    headers: {'x-api-key': process.env.CLIPDROP_API_KEY,},
    responseType: "arraybuffer",
   })

   const base64Image = `data:image/png;base64,${Buffer.from(data, 'binary').toString('base64')}`;

  const {secure_url} = await cloudinary.uploader.upload(base64Image)


await sql` INSERT INTO creations (user_id, prompt, content, type, publish) 
VALUES (${userId}, ${prompt}, ${secure_url}, 'image', ${publish ?? false })`;


res.json({ success: true, content: secure_url})


  } catch (error) {
    console.log(error.message)
    res.json({ success: false, message: error.message})
  }
}


//........Remove Background Image..........
export const removeImageBackground = async (req, res)=>{
  try {
    const { userId } = req.auth();
    const image = req.file;
    const plan = req.plan;

    if (plan !== 'premium') {
      return res.json({ success: false, message: "This feature is only available for premium subscriptions." })
    }

  const {secure_url} = await cloudinary.uploader.upload(image.path, {
    transformation: [
      {
        effect: "background_removal" 
      }
    ]
  })

await sql` INSERT INTO creations (user_id, prompt, content, type) 
VALUES (${userId}, 'Remove background from image' , ${secure_url}, 'image')`;

res.json({ success: true, content: secure_url})


  } catch (error) {
    console.log(error.message)
    res.json({ success: false, message: error.message})
  }
}


//........Remove Image object....
export const removeImageObject = async (req, res)=>{
  try {
    const { userId } = req.auth();
    const { object } = req.body;
    // const { image } = req.file;
    const image = req.file;
    const plan = req.plan;

    if (plan !== 'premium') {
      return res.json({ success: false, message: "This feature is only available for premium subscriptions."})
    }

  const {public_id} = await cloudinary.uploader.upload(image.path)

  const imageUrl = cloudinary.url(public_id, {
    transformation: [{effect: `gen_remove:${object}`}],
    resource_type: 'image'
  })

await sql` INSERT INTO creations (user_id, prompt, content, type) 
VALUES (${userId}, ${`Removed ${object} from image`} , ${imageUrl}, 'image')`;

res.json({ success: true, content: imageUrl})


  } catch (error) {
    console.log(error.message)
    res.json({ success: false, message: error.message})
  }
}


 //..........Resume Review  .............
// export const resumeReview = async (req, res)=>{
//   try {
//     const { userId } = req.auth();
//     const resume = req.file;
//     const plan = req.plan;

//     if (plan !== 'premium') {
//       return res.json({ success: false, message: "This feature is only available for premium subscriptions."})
//     }

//   if(resume.size > 5 * 1024 * 1024){
//     return res.json({success: false, message: "Resume file size exceeds allowed size (5MB). "})
//   }

//   const dataBuffer = fs.readFileSync(resume.path)
//   const pdfData = await pdf(dataBuffer)

//   const prompt = `Review the following resume and provide constructive feedback on its strengths, weakness, and areas for improvement. Resume Content:\n\n${pdfData.text}`;

//   const response = await AI.chat.completions.create({
//     model: "gemini-2.5-flash",
//     messages: [{ role: "user", content: prompt, }],
//     temperature: 0.7,
//     max_tokens: 1000,
// });

// const content = response.choices[0].message.content

// await sql` INSERT INTO creations (user_id, prompt, content, type) 
// VALUES (${userId}, 'Review the upload resume', ${content}, 'resume-review')`;

// res.json({ success: true, content})


//   } catch (error) {
//     console.log(error.message)
//     res.json({ success: false, message: error.message})
//   }
// }


// ...............Review Resume............
export const resumeReview = async (req, res) => {
  try {
    const { userId } = req.auth();
    const resume = req.file;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is only available for premium subscriptions."
      });
    }

    if (resume.size > 5 * 1024 * 1024) {
      return res.json({
        success: false,
        message: "Resume file size exceeds allowed size (5MB)."
      });
    }

    const dataBuffer = fs.readFileSync(resume.path);
    const pdfData = await pdf(dataBuffer);

    const prompt = `
You are a professional ATS resume reviewer.

Analyze the resume below and respond STRICTLY with the following format. Use bold headings in Markdown (**Heading**). Provide detailed explanations (2–4 lines) for **Summary**, and at least **5 points** for **Strengths** and **4 points** for **Weaknesses**.

**Format:**

**Summary**
(A detailed 2–4 line overview of the candidate's profile, experience, and skills)

**Strengths**
- Point 1 (detailed explanation)
- Point 2
- Point 3
- Point 4
- Point 5

**Weaknesses**
- Point 1 (detailed explanation)
- Point 2
- Point 3
- Point 4

Rules:
- Do NOT include other sections like Skills Evaluation, Formatting, or Suggestions
- Keep headings exactly as bold: **Summary**, **Strengths**, **Weaknesses**
- Use dash (-) for each point under Strengths and Weaknesses
- Keep content professional, clear, and readable
- Do NOT add any extra text before or after

Resume Content:
${pdfData.text}
`;

    const response = await AI.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
      max_tokens: 2000 
    });

    const content = response?.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return res.json({ success: false, message: "AI returned empty review" });
    }

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Resume detailed summary, strengths & weaknesses review', ${content}, 'resume-review')
    `;

    res.json({ success: true, content });

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};