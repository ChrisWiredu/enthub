// Advanced AI-Based FAQ System for KNUST Enterprise Hub
class AIFAQAssistant {
    constructor() {
        this.conversationMemory = [];
        this.userContext = {};
        this.sessionStartTime = Date.now();
        this.typicoProducts = []; // Will be populated from marketplace data
        
        this.knowledgeBase = {
            // Enhanced categories with comprehensive keywords and responses
            registration: {
                keywords: ['register', 'sign up', 'create account', 'how to join', 'registration', 'signup', 'account creation', 'new user', 'student verification'],
                intent: ['account_creation', 'business_registration', 'verification_process'],
                questions: [
                    {
                        q: 'How do I register on the platform?',
                        a: 'To register on KNUST Enterprise Hub:\n1. Click the "Sign Up" button on the homepage\n2. Enter your KNUST email address (must end with @st.knust.edu.gh)\n3. Create a secure password\n4. Fill in your student details (ID, hall, department)\n5. Complete email verification\n6. Your account will be activated after verification!',
                        tags: ['registration', 'student', 'email', 'verification']
                    },
                    {
                        q: 'Can I register my business?',
                        a: 'Absolutely! Here\'s how to register your business:\n1. Complete your student account registration first\n2. Go to "Register Business" in the navigation menu\n3. Fill out business information (name, category, description)\n4. Upload your business logo/image\n5. Set your location and operating hours\n6. Wait for admin approval (usually 1-3 business days)\n7. Start selling once approved!',
                        tags: ['business', 'seller', 'registration', 'approval']
                    },
                    {
                        q: 'What information do I need to register?',
                        a: 'For student registration:\n• KNUST email (@st.knust.edu.gh)\n• Student ID number\n• Full name (as on student records)\n• Hall of residence\n• Department/program\n• Phone number\n\nFor business registration (additional):\n• Business name and category\n• Description of products/services\n• Business logo/image\n• Location and operating hours\n• Payment details (MoMo number)',
                        tags: ['requirements', 'documents', 'information']
                    },
                    {
                        q: 'Why do I need KNUST email for registration?',
                        a: 'We require KNUST email (@st.knust.edu.gh) to:\n• Verify you\'re a current KNUST student\n• Maintain platform security and trust\n• Ensure all users are part of the KNUST community\n• Enable campus-specific features and locations\n• Facilitate easy communication between students',
                        tags: ['verification', 'security', 'student', 'email']
                    }
                ]
            },
            payment: {
                keywords: ['payment', 'pay', 'momo', 'mobile money', 'checkout', 'cost', 'price', 'transaction', 'billing', 'refund', 'charge', 'wallet', 'cash'],
                intent: ['payment_methods', 'transaction_process', 'payment_issues', 'refund_policy'],
                questions: [
                    {
                        q: 'What payment methods are accepted?',
                        a: 'KNUST Enterprise Hub accepts several payment methods:\n\n📱 Mobile Money:\n• MTN Mobile Money\n• Vodafone Cash\n• AirtelTigo Money\n\n💵 Alternative Methods:\n• Cash on delivery (available for selected businesses)\n• Bank transfers (for larger orders)\n\nMobile Money is the most popular and fastest payment method on campus!',
                        tags: ['payment', 'methods', 'momo', 'cash']
                    },
                    {
                        q: 'How does MoMo payment work?',
                        a: 'MoMo payments are super easy:\n\n1. Select your mobile network (MTN, Vodafone, or AirtelTigo)\n2. Enter your registered MoMo number\n3. Complete your order details\n4. You\'ll receive a USSD prompt on your phone\n5. Enter your MoMo PIN to authorize payment\n6. Payment confirmed instantly!\n\n💡 Tip: Make sure you have sufficient balance and your MoMo is active!',
                        tags: ['momo', 'mobile', 'payment', 'process']
                    },
                    {
                        q: 'Are there any transaction fees?',
                        a: 'Transaction fees explained:\n\n✅ Platform fees: FREE! No additional charges from KNUST Enterprise Hub\n💰 MoMo fees: Standard charges apply based on your network:\n• MTN: 1% (min GHS 0.01, max GHS 10)\n• Vodafone: 1% (similar structure)\n• AirtelTigo: 1% (similar structure)\n\nThese are your normal MoMo charges - nothing extra!',
                        tags: ['fees', 'charges', 'cost', 'momo']
                    },
                    {
                        q: 'What if my payment fails?',
                        a: 'If your payment fails, here\'s what to do:\n\n1. Check your MoMo balance\n2. Ensure your number is correctly entered\n3. Verify MoMo service is active\n4. Try again after a few minutes\n5. Contact the business owner if the issue persists\n6. Reach our support team if needed\n\n💡 Common issues: Insufficient balance, wrong PIN, network problems',
                        tags: ['payment', 'failed', 'troubleshooting', 'issues']
                    },
                    {
                        q: 'Can I get a refund?',
                        a: 'Refund policy:\n\n✅ Eligible for refunds:\n• Order not delivered\n• Wrong item received\n• Item significantly different from description\n• Business cancels your order\n\n📋 Process:\n1. Contact the business first (within 24 hours)\n2. If unresolved, contact our support\n3. Provide order details and photos if applicable\n4. Refunds processed within 2-5 business days\n\n❌ No refunds for: Change of mind, custom orders (unless defective)',
                        tags: ['refund', 'policy', 'return', 'money-back']
                    }
                ]
            },
            delivery: {
                keywords: ['delivery', 'shipping', 'location', 'pickup', 'how long', 'when', 'tracking', 'time', 'address', 'transport', 'logistics', 'arrive'],
                intent: ['delivery_process', 'location_coverage', 'delivery_time', 'order_tracking'],
                questions: [
                    {
                        q: 'How does delivery work?',
                        a: 'Delivery on KNUST campus is convenient and fast! 🚚\n\n📦 Process:\n1. Place your order and provide delivery details\n2. Business confirms your order\n3. Preparation begins (cooking, packaging, etc.)\n4. Delivery person picks up your order\n5. Real-time updates via SMS/WhatsApp\n6. Delivered to your specified location!\n\n⏱️ Typical delivery times:\n• Food: 30-60 minutes\n• Products: 1-3 hours (same day)\n• Services: As scheduled',
                        tags: ['delivery', 'process', 'timeline', 'campus']
                    },
                    {
                        q: 'Where can orders be delivered?',
                        a: 'We deliver all across KNUST campus! 🏫\n\n🏠 Residential Areas:\n• Unity Hall • Independence Hall\n• Republic Hall • Katanga Hall\n• Africa Hall • Queen\'s Hall\n• University Hall • New Hall\n• Graduate Hostels • Private Hostels (Brunei, etc.)\n\n🏛️ Academic Areas:\n• College of Engineering\n• College of Science\n• KNUST Business School\n• Institute of Distance Learning\n• Library Complex • Administration Block\n\n📍 Just provide clear landmark descriptions!',
                        tags: ['locations', 'halls', 'campus', 'delivery-areas']
                    },
                    {
                        q: 'Can I track my order?',
                        a: 'Absolutely! Order tracking is available: 📱\n\n🔍 Tracking methods:\n• Order ID provided after purchase\n• SMS updates on order status\n• WhatsApp contact with business owner\n• Real-time status in your account dashboard\n\n📋 Order statuses:\n• Confirmed ✅\n• Preparing 👨‍🍳\n• Ready for pickup 📦\n• Out for delivery 🚚\n• Delivered ✨\n\nYou\'ll get notifications at each stage!',
                        tags: ['tracking', 'status', 'updates', 'notifications']
                    },
                    {
                        q: 'What are the delivery charges?',
                        a: 'Delivery charges vary by distance and business: 💰\n\n🆓 Free delivery:\n• Often available for orders above GHS 20-50\n• Some businesses offer free campus delivery\n• Pickup is always free!\n\n💵 Typical charges:\n• Within halls/close areas: GHS 2-5\n• Cross-campus delivery: GHS 5-10\n• Express delivery (under 30 min): GHS 10-15\n\n📝 Delivery fees are clearly shown before checkout!',
                        tags: ['delivery', 'charges', 'fees', 'cost']
                    },
                    {
                        q: 'What if my delivery is late?',
                        a: 'We understand delays can be frustrating! ⏰\n\n📞 What to do:\n1. Check your order tracking first\n2. Contact the business directly (WhatsApp/phone)\n3. Allow extra time during peak hours:\n   • Lunch: 12-2 PM\n   • Dinner: 6-8 PM\n   • Weekends & exam periods\n\n🎯 If significantly delayed:\n• Business may offer discount/compensation\n• Contact our support for assistance\n• Consider alternative businesses for urgent needs',
                        tags: ['delay', 'late', 'support', 'compensation']
                    }
                ]
            },
            business: {
                keywords: ['business', 'seller', 'service', 'verification', 'approve', 'list', 'selling', 'vendor', 'merchant', 'entrepreneur', 'startup', 'income', 'profit'],
                intent: ['become_seller', 'business_approval', 'seller_requirements', 'business_management'],
                questions: [
                    {
                        q: 'How do I become a seller?',
                        a: 'Start your entrepreneurial journey on KNUST Enterprise Hub! 🚀\n\n📋 Step-by-step process:\n1. Create and verify your student account\n2. Click "Register Business" in the menu\n3. Choose your business category\n4. Fill in business details and description\n5. Upload business logo/photos\n6. Set location and operating hours\n7. Configure payment details (MoMo)\n8. Submit for admin review\n9. Start selling once approved! 💰\n\n✨ Pro tip: Complete profiles get approved faster!',
                        tags: ['seller', 'registration', 'business', 'entrepreneurship']
                    },
                    {
                        q: 'What can I sell on the platform?',
                        a: 'Lots of opportunities for student entrepreneurs! 💡\n\n🍕 Food & Beverages:\n• Homemade meals, snacks, drinks\n• Baked goods, local dishes\n• Fresh fruits, healthy options\n\n👕 Fashion & Accessories:\n• Clothing, shoes, bags\n• Jewelry, watches, accessories\n• Custom designs, printing\n\n📚 Academic & Services:\n• Tutoring, assignment help\n• Typing, design services\n• Textbooks, stationery\n\n🔧 Tech & Electronics:\n• Phone accessories, gadgets\n• Repairs, software services\n• Custom tech solutions\n\n❌ Prohibited: Illegal items, alcohol, weapons, counterfeit goods',
                        tags: ['products', 'services', 'categories', 'allowed']
                    },
                    {
                        q: 'How long does business approval take?',
                        a: 'Business approval timeline: ⏱️\n\n🚀 Fast track (1-2 days):\n• Complete profile with all details\n• Clear business photos/logo\n• Valid student verification\n• Proper business description\n\n⏳ Standard (2-3 days):\n• Missing some details\n• Unclear photos\n• Needs verification clarification\n\n🐌 Delayed (3-5 days):\n• Incomplete information\n• Questionable business type\n• Student verification issues\n\n📱 You\'ll get SMS/email updates on approval status!',
                        tags: ['approval', 'timeline', 'verification', 'process']
                    },
                    {
                        q: 'How much can I earn as a seller?',
                        a: 'Earning potential varies by business type! 💰\n\n📊 Typical monthly earnings:\n• Food vendors: GHS 500-3000\n• Service providers: GHS 300-2000\n• Product sellers: GHS 200-1500\n• Tutors: GHS 400-2500\n\n🔑 Success factors:\n• Quality products/services\n• Good customer reviews\n• Consistent availability\n• Competitive pricing\n• Professional presentation\n\n💡 Top earners often run multiple businesses or offer premium services!',
                        tags: ['earnings', 'income', 'profit', 'success']
                    },
                    {
                        q: 'Do I need any permits to sell?',
                        a: 'Great question about compliance! 📋\n\n✅ Platform requirements:\n• Valid KNUST student status\n• Complete business registration\n• Admin approval\n\n🏛️ University requirements:\n• Most student businesses are informal and allowed\n• Food businesses: Consider basic food safety\n• Large operations: May need university permission\n\n⚖️ Legal considerations:\n• Register with Registrar General (for formal businesses)\n• Ghana Revenue Authority (if earning above threshold)\n• Municipal permits (for certain businesses)\n\n💡 Start small and grow gradually - many successful student businesses began informally!',
                        tags: ['permits', 'legal', 'compliance', 'requirements']
                    }
                ]
            },
            support: {
                keywords: ['help', 'support', 'contact', 'problem', 'issue', 'complaint', 'assistance', 'customer service', 'report', 'feedback', 'bug'],
                intent: ['get_help', 'report_issue', 'contact_support', 'technical_support'],
                questions: [
                    {
                        q: 'How can I contact support?',
                        a: 'We\'re here to help! 🤝 Multiple ways to reach us:\n\n📧 Email: support@knustenterprisehub.com\n📱 WhatsApp: +233 XX XXX XXXX\n📞 Call: +233 XX XXX XXXX\n💬 Live chat: Available 9 AM - 9 PM\n\n⏰ Response times:\n• Live chat: Immediate\n• WhatsApp: Within 1 hour\n• Email: Within 24 hours\n• Calls: 9 AM - 6 PM, Mon-Fri\n\n🎯 For fastest help, use live chat or WhatsApp!',
                        tags: ['contact', 'support', 'help', 'communication']
                    },
                    {
                        q: 'What if I have a problem with my order?',
                        a: 'Let\'s resolve your order issue quickly! 🛠️\n\n1️⃣ First step - Contact the business:\n• Use WhatsApp/phone number provided\n• Reference your order ID\n• Explain the issue clearly\n• Most issues resolved directly!\n\n2️⃣ If business doesn\'t respond:\n• Wait 2-4 hours for response\n• Contact our support team\n• Provide order details and screenshots\n\n3️⃣ We\'ll help by:\n• Mediating between you and business\n• Facilitating refunds if needed\n• Taking action against non-responsive businesses\n\n💡 Common issues: Wrong order, delivery delays, quality concerns',
                        tags: ['order', 'problem', 'resolution', 'mediation']
                    },
                    {
                        q: 'How do I report a business?',
                        a: 'We take business standards seriously! 🛡️\n\n📋 When to report:\n• Poor product/service quality\n• Unprofessional behavior\n• Delivery issues/non-delivery\n• Fraud or scam attempts\n• Inappropriate content\n\n📝 How to report:\n1. Collect evidence (screenshots, photos)\n2. Note order ID and business name\n3. Contact support with details\n4. We investigate within 24-48 hours\n\n⚡ Immediate action for:\n• Fraud/scams\n• Safety concerns\n• Harassment\n\n🎯 We may: warn, suspend, or remove businesses violating our terms',
                        tags: ['report', 'business', 'violation', 'investigation']
                    },
                    {
                        q: 'I found a bug or technical issue',
                        a: 'Thanks for helping us improve! 🐛➡️✨\n\n🔧 For technical issues:\n1. Describe what happened\n2. Tell us what you expected\n3. Share your device/browser info\n4. Include screenshots if possible\n5. Email: tech@knustenterprisehub.com\n\n🏆 Bug bounty program:\n• Report critical bugs: Get GHS 20-100 credit\n• Suggest improvements: Earn platform credits\n• Help us build a better platform!\n\n⚡ Priority issues: Payment problems, login issues, data loss',
                        tags: ['bug', 'technical', 'issue', 'reporting']
                    }
                ]
            },
            general: {
                keywords: ['about', 'what is', 'platform', 'hub', 'knust', 'student', 'community', 'marketplace', 'campus', 'university'],
                intent: ['platform_info', 'community_benefits', 'platform_usage', 'student_ecosystem'],
                questions: [
                    {
                        q: 'What is KNUST Enterprise Hub?',
                        a: 'Welcome to KNUST Enterprise Hub! 🎓✨\n\nWe\'re the premier student marketplace connecting the KNUST community! Our platform empowers students to:\n\n🛒 For Buyers:\n• Discover amazing student-run businesses\n• Order food, products, and services\n• Support fellow students\n• Enjoy convenient campus delivery\n\n💼 For Entrepreneurs:\n• Start and grow your business\n• Reach thousands of students\n• Earn income while studying\n• Build your professional network\n\n🤝 Building a thriving campus economy where students support students!',
                        tags: ['platform', 'overview', 'community', 'marketplace']
                    },
                    {
                        q: 'Is this platform only for KNUST students?',
                        a: 'Yes, absolutely! 🎓 KNUST Enterprise Hub is exclusively for the KNUST community:\n\n✅ Who can join:\n• Current KNUST students (undergraduate & graduate)\n• KNUST staff and faculty (coming soon!)\n• Must have valid @st.knust.edu.gh email\n\n🔒 Why exclusive?\n• Creates a trusted, safe environment\n• Supports the KNUST student economy\n• Enables campus-specific features\n• Builds stronger community connections\n• Ensures relevant local content\n\n🌍 We believe in the power of our KNUST community!',
                        tags: ['exclusive', 'community', 'verification', 'students']
                    },
                    {
                        q: 'How do I find businesses near me?',
                        a: 'Finding nearby businesses is super easy! 📍\n\n🔍 Search methods:\n• Use the search bar (type business name/category)\n• Filter by location (select your hall/area)\n• Browse categories (Food, Services, etc.)\n• Sort by distance or ratings\n\n📱 Smart features:\n• "Near Me" shows closest businesses\n• Map view for visual browsing\n• Hall-specific filtering\n• Popular in your area recommendations\n\n⭐ Pro tips:\n• Check ratings and reviews\n• Look for "Fast Delivery" badges\n• Try "Trending Now" for popular choices',
                        tags: ['search', 'location', 'filtering', 'discovery']
                    },
                    {
                        q: 'What makes this platform special?',
                        a: 'KNUST Enterprise Hub is uniquely designed for our campus! 🌟\n\n🎯 Campus-focused features:\n• KNUST-specific locations and landmarks\n• Student-friendly pricing\n• Academic calendar awareness\n• Hall-to-hall delivery network\n\n💡 Student-first approach:\n• Built by students, for students\n• Affordable and accessible\n• Supports student entrepreneurship\n• Creates campus job opportunities\n\n🚀 Innovation at work:\n• AI-powered recommendations\n• Smart delivery routing\n• Integrated payment systems\n• Real-time order tracking\n\n🤝 Community impact: Every purchase supports a fellow student\'s dreams!',
                        tags: ['unique', 'features', 'campus', 'innovation']
                    }
                ]
            },
            // New advanced categories
            ai_help: {
                keywords: ['ai', 'artificial intelligence', 'smart', 'recommendations', 'suggestions', 'learn', 'personalized'],
                intent: ['ai_features', 'smart_recommendations', 'personalization'],
                questions: [
                    {
                        q: 'How does the AI recommendation system work?',
                        a: 'Our AI makes your experience smarter! 🤖✨\n\n🧠 How it learns:\n• Your order history and preferences\n• Popular items in your location\n• Time-based patterns (breakfast, lunch, dinner)\n• Reviews and ratings you give\n• Seasonal trends and events\n\n🎯 Personalized suggestions:\n• "You might like" recommendations\n• Best time to order from favorite businesses\n• New businesses matching your interests\n• Trending items in your area\n\n🔒 Privacy first: Your data stays secure and is only used to improve your experience!',
                        tags: ['ai', 'recommendations', 'personalization', 'learning']
                    }
                ]
            },
            trending: {
                keywords: ['trending', 'popular', 'best', 'top', 'hot', 'new', 'latest', 'featured'],
                intent: ['discover_popular', 'trending_content', 'recommendations'],
                questions: [
                    {
                        q: 'What\'s trending on campus right now?',
                        a: 'Here\'s what\'s hot on campus! 🔥\n\n🍕 Trending Foods:\n• Jollof rice and chicken\n• Fresh fruit smoothies\n• Local dishes (banku, fufu)\n• Healthy meal prep options\n\n📱 Popular Services:\n• Assignment typing\n• Phone repairs\n• Laundry services\n• Tutoring (especially during exams)\n\n🎯 Seasonal favorites:\n• Cold drinks during hot weather\n• Warm food during harmattan\n• Study snacks during exams\n• Special meals during holidays\n\n💡 Check the "Trending" section for real-time popular items!',
                        tags: ['trending', 'popular', 'current', 'campus']
                    }
                ]
            }
        };
        
        this.conversationHistory = [];
        this.initializeAI();
    }

    initializeAI() {
        console.log('AI FAQ Assistant initialized');
    }

    // Enhanced AI analysis with advanced NLP capabilities
    analyzeQuestion(question) {
        const normalizedQuestion = question.toLowerCase().trim();
        
        // Add conversation context if available
        const conversationContext = this.getConversationContext();
        
        // Enhanced preprocessing
        const processedQuestion = this.preprocessQuestion(normalizedQuestion);
        
        // Check for greetings and conversational elements
        if (this.isGreeting(normalizedQuestion)) {
            return this.generateGreetingResponse();
        }
        
        // Check for follow-up questions using conversation memory
        if (conversationContext.length > 0) {
            const contextualResponse = this.checkContextualQuestions(processedQuestion, conversationContext);
            if (contextualResponse) {
                return contextualResponse;
            }
        }
        
        // Enhanced exact/semantic matching
        for (const category in this.knowledgeBase) {
            const categoryData = this.knowledgeBase[category];
            
            for (const item of categoryData.questions) {
                const similarity = this.calculateAdvancedSimilarity(processedQuestion, item.q.toLowerCase());
                if (similarity > 0.75) {
                    return {
                        answer: this.personalizeResponse(item.a, category),
                        confidence: Math.min(0.95, 0.8 + similarity * 0.2),
                        category: category,
                        source: 'semantic_match',
                        similarity: similarity,
                        suggestedQuestions: this.getRelatedQuestions(category, item.tags || [])
                    };
                }
            }
        }

        // Advanced keyword and intent analysis
        let bestMatch = null;
        let highestScore = 0;

        for (const category in this.knowledgeBase) {
            const categoryData = this.knowledgeBase[category];
            let categoryScore = 0;
            let matchedKeywords = [];

            // Enhanced keyword matching with fuzzy logic
            for (const keyword of categoryData.keywords) {
                if (this.fuzzyMatch(processedQuestion, keyword)) {
                    categoryScore += 1;
                    matchedKeywords.push(keyword);
                }
            }

            // Intent-based scoring
            if (categoryData.intent) {
                for (const intent of categoryData.intent) {
                    if (this.detectIntent(processedQuestion, intent)) {
                        categoryScore += 1.5; // Intent matches are weighted higher
                    }
                }
            }

            if (categoryScore > highestScore) {
                highestScore = categoryScore;
                bestMatch = {
                    category: category,
                    score: categoryScore,
                    matchedKeywords: matchedKeywords
                };
            }
        }

        if (bestMatch && bestMatch.score > 0) {
            const categoryQuestions = this.knowledgeBase[bestMatch.category].questions;
            const bestQuestion = this.selectBestQuestion(categoryQuestions, processedQuestion, bestMatch.matchedKeywords);
            
            return {
                answer: this.personalizeResponse(bestQuestion.a, bestMatch.category),
                confidence: Math.min(0.85, 0.5 + (bestMatch.score * 0.15)),
                category: bestMatch.category,
                source: 'enhanced_keyword_match',
                matchedKeywords: bestMatch.matchedKeywords,
                suggestedQuestions: this.getRelatedQuestions(bestMatch.category, bestQuestion.tags || [])
            };
        }

        // Smart fallback with helpful suggestions
        return this.generateSmartFallback(processedQuestion);
    }
    
    // Advanced preprocessing for better understanding
    preprocessQuestion(question) {
        return question
            .replace(/[^\w\s]/g, ' ') // Remove punctuation
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim()
            .split(' ')
            .filter(word => word.length > 2) // Remove very short words
            .join(' ');
    }
    
    // Check for greetings
    isGreeting(question) {
        const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
        return greetings.some(greeting => question.includes(greeting));
    }
    
    // Generate personalized greeting
    generateGreetingResponse() {
        const greetings = [
            "Hello! 👋 I'm your AI assistant for KNUST Enterprise Hub. How can I help you today?",
            "Hi there! 😊 Welcome to KNUST Enterprise Hub. What would you like to know?",
            "Hey! 🌟 I'm here to help with any questions about our platform. What's on your mind?"
        ];
        
        return {
            answer: greetings[Math.floor(Math.random() * greetings.length)],
            confidence: 0.95,
            category: 'greeting',
            source: 'greeting_detection',
            suggestedQuestions: this.getSuggestedQuestions().slice(0, 4)
        };
    }
    
    // Get conversation context
    getConversationContext() {
        return this.conversationMemory.slice(-3); // Last 3 interactions
    }
    
    // Check for contextual follow-up questions
    checkContextualQuestions(question, context) {
        if (context.length === 0) return null;
        
        const lastResponse = context[context.length - 1];
        const contextCategory = lastResponse.response.category;
        
        // If asking for "more info" or "tell me more" about the last topic
        if (question.includes('more') || question.includes('tell me') || question.includes('what else')) {
            const categoryData = this.knowledgeBase[contextCategory];
            if (categoryData) {
                const relatedQuestions = categoryData.questions.filter(q => 
                    !this.conversationMemory.some(memory => 
                        memory.response.answer === q.a
                    )
                );
                
                if (relatedQuestions.length > 0) {
                    const nextQuestion = relatedQuestions[0];
                    return {
                        answer: this.personalizeResponse(nextQuestion.a, contextCategory),
                        confidence: 0.8,
                        category: contextCategory,
                        source: 'contextual_follow_up',
                        suggestedQuestions: relatedQuestions.slice(1, 4).map(q => q.q)
                    };
                }
            }
        }
        
        return null;
    }
    
    // Advanced similarity calculation with semantic understanding
    calculateAdvancedSimilarity(str1, str2) {
        const words1 = str1.split(' ');
        const words2 = str2.split(' ');
        
        // Exact word matches
        const exactMatches = words1.filter(word => words2.includes(word)).length;
        
        // Fuzzy matches for similar words
        let fuzzyMatches = 0;
        for (const word1 of words1) {
            for (const word2 of words2) {
                if (this.calculateSimilarity(word1, word2) > 0.7) {
                    fuzzyMatches += 0.5;
                }
            }
        }
        
        const totalMatches = exactMatches + fuzzyMatches;
        return totalMatches / Math.max(words1.length, words2.length);
    }
    
    // Fuzzy matching for keywords
    fuzzyMatch(text, keyword) {
        return text.includes(keyword) || 
               text.includes(keyword.slice(0, -1)) || // Handle plurals
               this.calculateSimilarity(text, keyword) > 0.6;
    }
    
    // Intent detection based on question patterns
    detectIntent(question, intent) {
        const intentPatterns = {
            'account_creation': ['create', 'make', 'register', 'sign up', 'new account'],
            'business_registration': ['business', 'sell', 'vendor', 'merchant'],
            'payment_methods': ['pay', 'payment', 'money', 'cost', 'price'],
            'delivery_process': ['deliver', 'shipping', 'send', 'receive'],
            'get_help': ['help', 'support', 'assistance', 'problem'],
            'platform_info': ['what is', 'about', 'how does', 'explain']
        };
        
        const patterns = intentPatterns[intent] || [];
        return patterns.some(pattern => question.includes(pattern));
    }
    
    // Select the best question from a category based on context
    selectBestQuestion(questions, userQuestion, matchedKeywords) {
        let bestQuestion = questions[0];
        let bestScore = 0;
        
        for (const question of questions) {
            let score = 0;
            const questionTags = question.tags || [];
            
            // Score based on tag matches with keywords
            for (const tag of questionTags) {
                if (matchedKeywords.some(keyword => keyword.includes(tag) || tag.includes(keyword))) {
                    score += 1;
                }
            }
            
            // Score based on question content similarity
            score += this.calculateSimilarity(userQuestion, question.q.toLowerCase()) * 2;
            
            if (score > bestScore) {
                bestScore = score;
                bestQuestion = question;
            }
        }
        
        return bestQuestion;
    }
    
    // Personalize responses based on user context and time
    personalizeResponse(response, category) {
        const currentHour = new Date().getHours();
        let personalizedResponse = response;
        
        // Add time-based personalization
        if (category === 'delivery' && currentHour >= 11 && currentHour <= 14) {
            personalizedResponse += '\n\n⏰ Lunch time tip: Orders might take a bit longer during peak hours (12-2 PM). Consider ordering early!';
        } else if (category === 'payment' && currentHour >= 22) {
            personalizedResponse += '\n\n🌙 Late night note: Some payment services might be slower after 10 PM. If you face issues, try again in the morning!';
        }
        
        return personalizedResponse;
    }
    
    // Get related questions based on category and tags
    getRelatedQuestions(category, tags) {
        const categoryData = this.knowledgeBase[category];
        if (!categoryData) return [];
        
        let relatedQuestions = categoryData.questions.map(q => q.q);
        
        // If we have tags, try to find questions from other categories with similar tags
        if (tags.length > 0) {
            for (const cat in this.knowledgeBase) {
                if (cat !== category) {
                    const otherQuestions = this.knowledgeBase[cat].questions.filter(q => 
                        q.tags && q.tags.some(tag => tags.includes(tag))
                    );
                    relatedQuestions.push(...otherQuestions.map(q => q.q));
                }
            }
        }
        
        return relatedQuestions.slice(0, 3);
    }
    
    // Generate smart fallback with contextual suggestions
    generateSmartFallback(question) {
        const suggestions = this.generateSmartSuggestions(question);
        
        return {
            answer: `I'm not entirely sure about that specific question, but I'm here to help! 🤔\n\nBased on what you asked, you might be interested in:\n\n${suggestions}\n\nOr feel free to rephrase your question, and I'll do my best to assist you! 😊`,
            confidence: 0.3,
            category: 'unknown',
            source: 'smart_fallback',
            suggestedQuestions: [
                'How do I register on the platform?',
                'What payment methods are accepted?',
                'How does delivery work?',
                'How do I become a seller?',
                'How can I contact support?'
            ]
        };
    }
    
    // Generate smart suggestions based on question content
    generateSmartSuggestions(question) {
        const suggestions = [];
        
        if (question.includes('food') || question.includes('eat') || question.includes('hungry')) {
            suggestions.push('• How to order food and check delivery options');
            suggestions.push('• Finding the best food vendors near your location');
        }
        
        if (question.includes('business') || question.includes('sell') || question.includes('money')) {
            suggestions.push('• How to start selling on the platform');
            suggestions.push('• Business registration and approval process');
        }
        
        if (question.includes('problem') || question.includes('issue') || question.includes('help')) {
            suggestions.push('• How to contact our support team');
            suggestions.push('• Common solutions to platform issues');
        }
        
        if (suggestions.length === 0) {
            suggestions.push('• General information about KNUST Enterprise Hub');
            suggestions.push('• How to get started as a buyer or seller');
        }
        
        return suggestions.join('\n');
    }

    // Calculate similarity between two strings
    calculateSimilarity(str1, str2) {
        const words1 = str1.split(' ');
        const words2 = str2.split(' ');
        const commonWords = words1.filter(word => words2.includes(word));
        return commonWords.length / Math.max(words1.length, words2.length);
    }

    // Get response for user question with enhanced memory
    getResponse(question) {
        const response = this.analyzeQuestion(question);
        
        // Add to both conversation history and memory
        const conversationEntry = {
            question: question,
            response: response,
            timestamp: new Date().toISOString(),
            sessionTime: Date.now() - this.sessionStartTime
        };
        
        this.conversationHistory.push(conversationEntry);
        this.conversationMemory.push(conversationEntry);
        
        // Keep memory size manageable
        if (this.conversationMemory.length > 10) {
            this.conversationMemory = this.conversationMemory.slice(-10);
        }

        return response;
    }

    // Get suggested questions for a category
    getSuggestedQuestions(category = null) {
        if (category && this.knowledgeBase[category]) {
            return this.knowledgeBase[category].questions.map(q => q.q);
        }

        // Return popular questions from all categories
        const popularQuestions = [
            'How do I register on the platform?',
            'What payment methods are accepted?',
            'How does delivery work?',
            'How do I become a seller?',
            'How can I contact support?',
            'What is KNUST Enterprise Hub?'
        ];

        return popularQuestions;
    }

    // Show Enhanced AI FAQ Modal
    showModal() {
        const modalHTML = `
            <div class="modal fade" id="aiFAQModal" tabindex="-1" aria-labelledby="aiFAQModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header text-white" style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%);">
                            <div class="d-flex align-items-center">
                                <div class="ai-status-indicator me-2">
                                    <i class="fas fa-robot fa-2x"></i>
                                    <div class="status-dot"></div>
                                </div>
                                <div>
                                    <h5 class="modal-title mb-0" id="aiFAQModalLabel">
                                        AI Assistant
                            </h5>
                                    <small class="opacity-75">Powered by KNUST Enterprise Hub</small>
                                </div>
                            </div>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body p-0">
                            <!-- Chat Area -->
                            <div id="chatArea" class="chat-container">
                                <div class="ai-message mb-3 animate__animated animate__fadeIn">
                                    <div class="d-flex align-items-start">
                                        <div class="ai-avatar me-3">
                                            <div class="avatar-circle bg-primary">
                                                <i class="fas fa-robot text-white"></i>
                                            </div>
                                        </div>
                                        <div class="message-content">
                                            <div class="message-bubble ai-bubble">
                                                <p class="mb-2">👋 Hello! I'm your AI assistant for KNUST Enterprise Hub.</p>
                                                <p class="mb-0">I can help you with questions about registration, payments, delivery, business setup, and more. <strong>What would you like to know?</strong></p>
                                            </div>
                                            <small class="text-muted message-time">AI Assistant • Just now</small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Quick Questions -->
                            <div class="quick-questions-section">
                                <h6 class="text-muted mb-2">💡 Quick Questions:</h6>
                                <div class="d-flex flex-wrap gap-2" id="quickQuestions">
                                    ${this.getSuggestedQuestions().slice(0, 4).map(q => `
                                        <button class="btn btn-outline-primary btn-sm quick-question-btn" onclick="window.aiFAQ.askQuestion('${q.replace(/'/g, "&apos;")}')">
                                            ${q}
                                        </button>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- Typing Indicator -->
                            <div id="typingIndicator" class="typing-indicator d-none">
                                <div class="d-flex align-items-start">
                                    <div class="ai-avatar me-3">
                                        <div class="avatar-circle bg-primary">
                                            <i class="fas fa-robot text-white"></i>
                                        </div>
                                    </div>
                                    <div class="message-content">
                                        <div class="message-bubble ai-bubble typing-bubble">
                                            <div class="typing-dots">
                                                <span></span>
                                                <span></span>
                                                <span></span>
                                            </div>
                                        </div>
                                        <small class="text-muted message-time">AI is thinking...</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Enhanced Input Area -->
                        <div class="modal-footer chat-input-area">
                            <div class="input-group">
                                <input type="text" id="userQuestion" class="form-control chat-input" 
                                       placeholder="Ask me anything about KNUST Enterprise Hub..." 
                                       onkeypress="if(event.key==='Enter') window.aiFAQ.askQuestion()">
                                <button class="btn btn-primary send-btn" type="button" onclick="window.aiFAQ.askQuestion()">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                            <div class="d-flex justify-content-between align-items-center mt-2">
                                <small class="text-muted">
                                    <i class="fas fa-shield-alt me-1"></i>
                                    Secure AI • Privacy Protected
                                </small>
                                <div class="chat-actions">
                                    <button type="button" class="btn btn-outline-secondary btn-sm" onclick="window.aiFAQ.clearChat()">
                                        <i class="fas fa-broom me-1"></i>Clear
                                </button>
                            </div>
                        </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>
                .ai-status-indicator {
                    position: relative;
                }
                
                .status-dot {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    width: 12px;
                    height: 12px;
                    background: #00ff00;
                    border-radius: 50%;
                    border: 2px solid white;
                    animation: pulse-dot 2s infinite;
                }
                
                @keyframes pulse-dot {
                    0% { box-shadow: 0 0 0 0 rgba(0, 255, 0, 0.7); }
                    70% { box-shadow: 0 0 0 10px rgba(0, 255, 0, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(0, 255, 0, 0); }
                }
                
                .chat-container {
                    height: 400px;
                    overflow-y: auto;
                    padding: 20px;
                    background: linear-gradient(to bottom, #f8f9fa 0%, #ffffff 100%);
                    scroll-behavior: smooth;
                }
                
                .avatar-circle {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                }
                
                .message-bubble {
                    max-width: 80%;
                    padding: 12px 16px;
                    border-radius: 18px;
                    position: relative;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.1);
                    animation: slideInUp 0.3s ease-out;
                }
                
                .ai-bubble {
                    background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
                    color: #1565c0;
                    border-bottom-left-radius: 6px;
                }
                
                .user-bubble {
                    background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
                    color: white;
                    border-bottom-right-radius: 6px;
                    margin-left: auto;
                }
                
                .message-time {
                    font-size: 0.75rem;
                    margin-top: 4px;
                }
                
                .quick-questions-section {
                    padding: 15px 20px;
                    border-top: 1px solid #e9ecef;
                    background: #f8f9fa;
                }
                
                .quick-question-btn {
                    border-radius: 20px;
                    font-size: 0.85rem;
                    transition: all 0.2s ease;
                }
                
                .quick-question-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(0,0,0,0.15);
                }
                
                .typing-indicator {
                    padding: 0 20px 20px;
                }
                
                .typing-bubble {
                    background: #e9ecef;
                    color: #6c757d;
                }
                
                .typing-dots {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                
                .typing-dots span {
                    height: 8px;
                    width: 8px;
                    background: #6c757d;
                    border-radius: 50%;
                    animation: typing 1.4s infinite ease-in-out;
                }
                
                .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
                .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
                
                @keyframes typing {
                    0%, 80%, 100% {
                        transform: scale(0);
                        opacity: 0.5;
                    }
                    40% {
                        transform: scale(1);
                        opacity: 1;
                    }
                }
                
                .chat-input-area {
                    border-top: 1px solid #e9ecef;
                    background: white;
                    padding: 15px 20px;
                }
                
                .chat-input {
                    border: 2px solid #e9ecef;
                    border-radius: 25px;
                    padding: 12px 20px;
                    font-size: 0.95rem;
                    transition: border-color 0.2s ease;
                }
                
                .chat-input:focus {
                    border-color: #28a745;
                    box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25);
                }
                
                .send-btn {
                    border-radius: 50%;
                    width: 45px;
                    height: 45px;
                    margin-left: 10px;
                    transition: all 0.2s ease;
                }
                
                .send-btn:hover {
                    transform: scale(1.05);
                }
                
                @keyframes slideInUp {
                    from {
                        transform: translateY(20px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
                
                .user-message {
                    justify-content: flex-end;
                }
                
                .user-message .message-content {
                    align-items: flex-end;
                }
                
                .related-question-btn {
                    border-radius: 15px;
                    font-size: 0.8rem;
                    transition: all 0.2s ease;
                    border-color: #007bff;
                    color: #007bff;
                }
                
                .related-question-btn:hover {
                    background: #007bff;
                    color: white;
                    transform: translateY(-1px);
                    box-shadow: 0 2px 4px rgba(0,123,255,0.3);
                }
                
                .confidence-badge {
                    font-size: 0.7rem;
                    font-weight: 600;
                }
                
                .emoji {
                    font-size: 1.1em;
                    margin: 0 2px;
                }
                
                .suggested-questions {
                    border-top: 1px solid rgba(0,0,0,0.1);
                    padding-top: 10px;
                    margin-top: 10px !important;
                }
                
                .ai-response-content {
                    line-height: 1.6;
                }
                
                .ai-response-content p {
                    margin-bottom: 8px;
                }
                
                .chat-container::-webkit-scrollbar {
                    width: 6px;
                }
                
                .chat-container::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                }
                
                .chat-container::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 3px;
                }
                
                .chat-container::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                @media (max-width: 768px) {
                    .message-bubble {
                        max-width: 90%;
                    }
                    
                    .quick-questions-section {
                        padding: 10px 15px;
                    }
                    
                    .quick-question-btn, .related-question-btn {
                        font-size: 0.75rem;
                        margin-bottom: 5px;
                    }
                }
            </style>
        `;

        // Remove existing modal
        const existingModal = document.getElementById('aiFAQModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('aiFAQModal'));
        modal.show();

        // Focus on input when modal is shown
        document.getElementById('aiFAQModal').addEventListener('shown.bs.modal', () => {
            document.getElementById('userQuestion').focus();
        });

        // Clean up when modal is hidden
        document.getElementById('aiFAQModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    // Enhanced question handling with typing indicators
    askQuestion(question = null) {
        const questionInput = document.getElementById('userQuestion');
        const userQuestion = question || questionInput.value.trim();
        
        if (!userQuestion) {
            questionInput.focus();
            questionInput.style.borderColor = '#dc3545';
            setTimeout(() => {
                questionInput.style.borderColor = '#e9ecef';
            }, 1000);
            return;
        }

        // Disable input while processing
        if (questionInput) {
            questionInput.disabled = true;
            questionInput.value = '';
        }
        
        const sendBtn = document.querySelector('.send-btn');
        if (sendBtn) {
            sendBtn.disabled = true;
            sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        }

        // Add user message to chat
        this.addMessageToChat(userQuestion, 'user');
        
        // Show typing indicator
        this.showTypingIndicator();

        // Simulate realistic AI thinking time based on question complexity
        const thinkingTime = this.calculateThinkingTime(userQuestion);
        
        setTimeout(() => {
            const response = this.getResponse(userQuestion);
            this.hideTypingIndicator();
            this.addMessageToChat(response.answer, 'ai', response);
            
            // Re-enable input
        if (questionInput) {
                questionInput.disabled = false;
                questionInput.focus();
            }
            
            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
            }
        }, thinkingTime);
    }
    
    // Calculate realistic thinking time based on question complexity
    calculateThinkingTime(question) {
        const baseTime = 800; // Base thinking time
        const wordsCount = question.split(' ').length;
        const complexityMultiplier = Math.min(wordsCount * 50, 1000); // Max 1 second extra
        return baseTime + complexityMultiplier;
    }
    
    // Show typing indicator
    showTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.remove('d-none');
            this.scrollToBottom();
        }
    }
    
    // Hide typing indicator
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.add('d-none');
        }
    }
    
    // Scroll to bottom of chat
    scrollToBottom() {
        const chatArea = document.getElementById('chatArea');
        if (chatArea) {
        setTimeout(() => {
                chatArea.scrollTop = chatArea.scrollHeight;
            }, 100);
        }
    }

    // Enhanced message display with improved styling
    addMessageToChat(message, sender, responseData = null) {
        const chatArea = document.getElementById('chatArea');
        if (!chatArea) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `${sender}-message mb-3`;
        messageDiv.style.animation = 'slideInUp 0.3s ease-out';

        if (sender === 'user') {
            messageDiv.innerHTML = `
                <div class="d-flex align-items-start justify-content-end user-message">
                    <div class="message-content me-3">
                        <div class="message-bubble user-bubble">
                            <p class="mb-0">${this.formatMessage(message)}</p>
                        </div>
                        <small class="text-muted message-time d-block text-end">You • ${this.getTimeString()}</small>
                    </div>
                    <div class="user-avatar">
                        <div class="avatar-circle bg-success">
                            <i class="fas fa-user text-white"></i>
                        </div>
                    </div>
                </div>
            `;
        } else {
            const confidenceColor = responseData.confidence > 0.8 ? 'success' : responseData.confidence > 0.6 ? 'info' : responseData.confidence > 0.4 ? 'warning' : 'secondary';
            const suggestedQuestions = responseData.suggestedQuestions || [];
            
            messageDiv.innerHTML = `
                <div class="d-flex align-items-start">
                    <div class="ai-avatar me-3">
                        <div class="avatar-circle bg-primary">
                            <i class="fas fa-robot text-white"></i>
                        </div>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble ai-bubble">
                            <div class="ai-response-content">
                                ${this.formatMessage(message)}
                            </div>
                            ${suggestedQuestions.length > 0 ? `
                                <div class="suggested-questions mt-3">
                                    <div class="d-flex align-items-center mb-2">
                                        <i class="fas fa-lightbulb text-warning me-1"></i>
                                        <small class="text-muted fw-bold">Related questions:</small>
                                    </div>
                                    <div class="d-flex flex-wrap gap-1">
                                        ${suggestedQuestions.slice(0, 3).map(q => `
                                            <button class="btn btn-outline-primary btn-sm related-question-btn" onclick="window.aiFAQ.askQuestion('${q.replace(/'/g, "&apos;")}')">
                                                <i class="fas fa-arrow-right me-1"></i>${q.length > 40 ? q.substring(0, 40) + '...' : q}
                                            </button>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="d-flex align-items-center justify-content-between">
                            <small class="text-muted message-time">
                                <i class="fas fa-robot me-1"></i>AI Assistant • ${this.getTimeString()}
                        </small>
                            <div class="d-flex align-items-center">
                                ${responseData.source ? `<small class="text-muted me-2" title="Response source: ${responseData.source}"><i class="fas fa-info-circle"></i></small>` : ''}
                                <span class="badge bg-${confidenceColor} confidence-badge" title="AI Confidence Level">
                                    ${Math.round(responseData.confidence * 100)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        chatArea.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Add animation classes for better UX
        setTimeout(() => {
            messageDiv.style.animation = '';
        }, 300);
    }
    
    // Format message text with proper line breaks and styling
    formatMessage(message) {
        return message
            .replace(/\n\n/g, '</p><p class="mb-2">')
            .replace(/\n/g, '<br>')
            .replace(/^/, '<p class="mb-2">')
            .replace(/$/, '</p>')
            .replace(/•/g, '<i class="fas fa-check-circle text-success me-1"></i>')
            .replace(/🎯|💡|⭐|📱|🔑|✅|❌|📋|⚡|🌟|💰|📧|📞|💬|⏰|🚀|📦|🏠|🏛️|📍|🔍|🆓|💵|📝|🎯|📞|🌙|🐌|⏳|🛡️|🤝|📧|🐛|➡️|✨|🔧|🏆|⚖️|🤔|😊|👋|🍕|👕|📚|❌|🎓|🔒|🌍|📱|🔍|⭐|💡|🚚|📦|👨‍🍳|🚚|✨|📱|⏰|💰|🆓|💵|📝|📞|🌙|🔥|📱|🎯|🤖|🧠|🎯|🔒/g, '<span class="emoji">$&</span>');
    }
    
    // Get formatted time string
    getTimeString() {
        return new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    // Clear chat with enhanced welcome message
    clearChat() {
        const chatArea = document.getElementById('chatArea');
        if (chatArea) {
            // Keep the enhanced welcome message
            chatArea.innerHTML = `
                <div class="ai-message mb-3 animate__animated animate__fadeIn">
                    <div class="d-flex align-items-start">
                        <div class="ai-avatar me-3">
                            <div class="avatar-circle bg-primary">
                                <i class="fas fa-robot text-white"></i>
                            </div>
                        </div>
                        <div class="message-content">
                            <div class="message-bubble ai-bubble">
                                <p class="mb-2">👋 Hello! I'm your AI assistant for KNUST Enterprise Hub.</p>
                                <p class="mb-0">I can help you with questions about registration, payments, delivery, business setup, and more. <strong>What would you like to know?</strong></p>
                            </div>
                            <small class="text-muted message-time">AI Assistant • ${this.getTimeString()}</small>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // Reset conversation state
        this.conversationHistory = [];
        this.conversationMemory = [];
        
        // Update quick questions with fresh suggestions
        this.updateQuickQuestions();
    }
    
    // Update quick questions dynamically
    updateQuickQuestions() {
        const quickQuestionsContainer = document.getElementById('quickQuestions');
        if (quickQuestionsContainer) {
            const suggestions = this.getSuggestedQuestions().slice(0, 4);
            quickQuestionsContainer.innerHTML = suggestions.map(q => `
                <button class="btn btn-outline-primary btn-sm quick-question-btn" onclick="window.aiFAQ.askQuestion('${q.replace(/'/g, "&apos;")}')">
                    ${q}
                </button>
            `).join('');
        }
    }
}

// Initialize AI FAQ Assistant
window.aiFAQ = new AIFAQAssistant();

// Global function to show AI FAQ modal
window.showAIFAQModal = function(event) {
    if (event) event.preventDefault();
    window.aiFAQ.showModal();
};
