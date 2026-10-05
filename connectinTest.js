import OpenAI from 'openai';

// 1. Initialize the client with your custom URL and Key
const openai = new OpenAI({
  apiKey:  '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', 
  baseURL: 'https://integrate.api.nvidia.com/v1', // Fallback to default if empty
});

async function runValidationDemo() {
  console.log("⏳ Starting Question Validation Demo...");
  console.log(`🔗 Target URL: ${openai.baseURL}`);

  // 1. Define the 10 questions and the mock short answers to be graded
  const evaluationPayload = [
    { id: 1, question: "What is the primary function of red blood cells?", studentAnswer: "They carry oxygen around the body." },
    { id: 2, question: "Why does ice float on water?", studentAnswer: "Because ice is heavier than water." }, // Incorrect
    { id: 3, question: "What causes the seasons on Earth?", studentAnswer: "The tilt of the Earth's axis as it orbits the sun." },
    { id: 4, question: "What is photosynthesis?", studentAnswer: "Plants turning sunlight, water, and CO2 into sugar and oxygen." },
    { id: 5, question: "Who wrote 'Romeo and Juliet'?", studentAnswer: "William Shakespeare." },
    { id: 6, question: "What is the capital of France?", studentAnswer: "London." }, // Incorrect
    { id: 7, question: "What does HTML stand for?", studentAnswer: "Hyper Text Markup Language." },
    { id: 8, question: "What is a prime number?", studentAnswer: "A number that can only be divided by 1 and itself." },
    { id: 9, question: "How many planets are in our solar system?", studentAnswer: "Eight planets." },
    { id: 10, question: "What is the main gas found in Earth's atmosphere?", studentAnswer: "Oxygen." } // Incorrect, it's Nitrogen
  ];

  // 2. Build a system prompt that forces the AI to behave like a strict JSON grader
  const systemPrompt = `You are an automated grading assistant. 
Evaluate the provided array of short answers against their respective questions. 
For each item, provide a score from 0 to 100, and a very brief feedback explanation.
You MUST return your response strictly as a JSON object matching this structure:
{
  "results": [
    { "id": 1, "score": 100, "feedback": "..." },
    ...
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "poolside/laguna-xs-2.1",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(evaluationPayload) }
      ],
      // We enforce JSON format so the code doesn't break when parsing
      response_format: { type: "json_object" }, 
      max_tokens: 1500,
      temperature: 0.2 // Low temperature for consistent grading logic
    });

    console.log("\n✅ Demo Run Successful! Raw JSON received.");
    
    // 3. Parse and cleanly display the results
    const rawContent = response.choices[0].message.content;
    const data = JSON.parse(rawContent);

    console.log("\n📊 --- GRADING RESULTS ---");
    data.results.forEach((res) => {
      const original = evaluationPayload.find(p => p.id === res.id);
      console.log(`\n📝 Q: "${original.question}"`);
      console.log(`   ✍️ Student: "${original.studentAnswer}"`);
      
      // Visual indicator for pass/fail
      const StatusIcon = res.score >= 70 ? "🟢" : "🔴";
      console.log(`   💯 Score: ${StatusIcon} ${res.score}/100`);
      console.log(`   💡 Feedback: ${res.feedback}`);
    });
    console.log("\n---------------------------");
    
  } catch (error) {
    console.error("\n❌ Demo Validation Failed!");
    console.error(`🚨 Error Message: ${error.message}`);
    
    if (error.status === 401) {
      console.error("💡 Hint: Your API key appears to be invalid or expired.");
    } else if (error.status === 404) {
      console.error("💡 Hint: Check your OPENAI_URL. The model or path structure might be wrong.");
    } else {
      console.error("💡 Hint: Check JSON parsing errors, internet connection, or network proxy routing.");
    }
  }
}

runValidationDemo();
