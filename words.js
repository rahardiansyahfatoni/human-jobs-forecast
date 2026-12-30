// Every question and every line in the letters. A question looks like ["Question", ["Answer", years added, "Line for the letter"], ...].
// Only one question per job has lines, so each letter says one thing about the person's work.
const RANKS = [["intern","Intern or trainee",-0.5],["junior","Junior",-0.5],["mid","Mid-level",0],["senior","Senior or lead",3],["manager","Manager",4],["director","Director or VP",6],["ceo","CEO, founder or owner",40],["free","Freelancer",1]];
const POLICY = [
 [
  "banned",
  "AI is banned",
  5,
  "AI is still banned for employees. This letter was written with it."
 ],
 [
  "quiet",
  "No rules, people use it quietly",
  0,
  "We know you have been using AI quietly. So has your manager. So did the person who wrote this letter."
 ],
 [
  "ok",
  "Allowed and encouraged",
  -1.5,
  "We encouraged you to use AI to save time. We have now decided whose time to save."
 ],
 [
  "must",
  "We're required to use it",
  -3,
  "Thank you for attending the AI training. You were told it would help you with your work. It was learning your work."
 ],
 [
  "dunno",
  "I don't know",
  1,
  "You asked several times what our AI policy is. This letter is the policy."
 ]
];
// The last value is the share of US firms this size using AI, in percent. See models.js for the source.
const SIZE = [["solo","Just me",0],["4","2 to 4 people",23.1],["9","5 to 9 people",24.4],["19","10 to 19 people",26.3],["49","20 to 49 people",28.7],["99","50 to 99 people",32.8],["249","100 to 249 people",38.3],["250","250 people or more",43.7]];
// The last value names the survey sector in models.js. Empty means the survey has no figure.
const INDUSTRY = [["Arts and sport", "Arts and sport", "arts"], ["Automotive", "Automotive", "make"], ["Aviation and shipping", "Aviation and shipping", "move"], ["Beauty, fitness and personal care", "Beauty, fitness and personal care", "serv"], ["Construction", "Construction", "build"], ["Defence and security", "Defence and security", ""], ["Education", "Education", "edu"], ["Energy and utilities", "Energy and utilities", "util"], ["Engineering services", "Engineering services", "prof"], ["Farming and plantations", "Farming and plantations", "farm"], ["Finance and insurance", "Finance and insurance", "fin"], ["Fishing and forestry", "Fishing and forestry", "farm"], ["Food production", "Food production", "make"], ["Games", "Games", "info"], ["Government", "Government", ""], ["Healthcare", "Healthcare", "health"], ["Heavy equipment and machinery", "Heavy equipment and machinery", "make"], ["Hotels, food and travel", "Hotels, food and travel", "food"], ["Legal and professional services", "Legal and professional services", "prof"], ["Manufacturing", "Manufacturing", "make"], ["Marketing and advertising", "Marketing and advertising", "prof"], ["Media and entertainment", "Media and entertainment", "info"], ["Mining", "Mining", "mine"], ["Non-profit", "Non-profit", "serv"], ["Oil and gas", "Oil and gas", "mine"], ["Pharmaceuticals and biotech", "Pharmaceuticals and biotech", "make"], ["Property and real estate", "Property and real estate", "prop"], ["Research and science", "Research and science", "prof"], ["Retail and e-commerce", "Retail and e-commerce", "shop"], ["Technology", "Technology", "info"], ["Telecommunications", "Telecommunications", "info"], ["Textiles and clothing", "Textiles and clothing", "make"], ["Transport and logistics", "Transport and logistics", "move"], ["Water and waste", "Water and waste", "util"], ["Other", "Other", ""]];
// field: name, stand-in occupation, what no system can do, questions
const FIELDS = {
11: ["Management", "11-1021.00", "take responsibility when it goes wrong", [
  ["How do most of your decisions get made?",["I decide alone",2,"You made the hard decisions alone and took the blame alone. The system has only been asked to do the first part."],["In meetings",1,"Most of your decisions were made in meetings. We are keeping the meetings."],["From data and reports",-1,"You decided from reports that people stayed late to finish. They will still be asked to stay late."]],
  ["How much of your week is one-to-one with your team?",["Almost none",-1.5],["A few hours",1],["Most of it",3]]]],
13: ["Business and finance", "13-1082.00", "tell when a client says yes but means no", [
  ["What do you produce most often?",["Reports and decks",-2,"Your last report took three weekends. It was open on the screen for four minutes."],["Decisions and approvals",2,"You were asked to approve things that had already been decided. The system approves faster."],["Relationships with clients or partners",3,"Your clients stayed because of you. They have been told nothing will change."]],
  ["How often do people change their mind after you deliver?",["Rarely",-1],["Often",1],["Every time",2]]]],
15: ["Computing", "15-1252.00", "say no to a deadline before it becomes everyone's weekend", [
  ["How old is the main system you look after?",["Under 3 years",-1.5],["3 to 10 years",1],["Older than 10 years",5]],
  ["How is your work documented?",["Thoroughly",-2,"You documented everything, as we asked. It made this much easier."],["Some of it",0,"Some of your work is documented. We will find out which parts on our first day without you."],["It's mostly in my head",4,"Most of what you know was never written down. You asked for time to do it every quarter."]]]],
17: ["Engineering and architecture", "17-2051.00", "sign its name and be answerable for it", [
  ["How often are you on site or in a lab?",["Rarely",-1,"You found the mistakes in the drawings before anyone had to build them."],["Every week",2,"You visited the site every week, mostly to catch what the drawings had missed."],["Most days",4,"You were on site most days. We have your reports, but not the reasons nothing went wrong."]],
  ["Who is responsible if a design fails?",["I sign it off",4],["My manager",0],["It's shared",1]]]],
19: ["Science", "19-1042.00", "admit that two years of work were wrong, and start again", [
  ["Where does your data come from?",["Experiments or fieldwork I run",4,"You collected the data yourself, often on days that nobody counted as work."],["Existing datasets",-2,"You always asked where the data came from. The system has not asked."],["Both",1,"Half of your job was deciding which data to trust. We only budgeted for the other half."]],
  ["How long does a typical project last?",["Weeks",-1],["Months",1],["Years",3]]]],
21: ["Social and community work", "21-1021.00", "sit with someone in silence and have it help", [
  ["How much of your day is paperwork?",["Under a quarter",2],["About half",0],["Most of it",-1.5]],
  ["How long do you usually work with the same person?",["One meeting",0,"You met most people only once, and remembered them longer than the form required."],["A few months",2,"It took months before people told you what was really wrong. The system will ask on the first day."],["Years",4,"People trusted you because you were still there the following year."]]]],
23: ["Law", "23-1011.00", "tell a client the truth when they are paying not to hear it", [
  ["What fills most of your time?",["Reviewing documents",-2,"You read every page so that nobody else had to. Nobody else did."],["Advising clients",2,"Clients called you late at night because they were scared, not because of the law."],["Hearings or negotiations",4,"You knew when to stop talking. We never listed that as a skill."]],
  ["How do you charge for your work?",["By the hour",-1],["Fixed fee",0],["I'm salaried",1]]]],
25: ["Education and libraries", "25-2021.00", "notice the quiet one at the back", [
  ["Who do you mostly work with?",["Children",4,"The children will ask where you went. Please suggest an answer before your last day."],["Teenagers",4,"Some students only came to school for your class. We do not measure this."],["Adults",1,"Your students came to class tired after a full day of work. So did you."]],
  ["How much of your material do you make yourself?",["Most of it",-0.5],["About half",0],["I use what I'm given",1]]]],
27: ["Arts, media and sport", "27-1024.00", "care about a detail nobody asked for", [
  ["What feedback do you hear most?",["Specific notes",-1.5,"You got clear notes and still stayed until it felt right. The system stops when the notes are done."],["\"Can you make it pop?\"",3,"You were asked to make it pop, and had to work out what they were really worried about."],["\"Go back to the first one\"",2,"After eleven revisions, the client chose the first version. The system will not mind. That is the main saving."]],
  ["Do people know your work by its style?",["Yes",4],["Within my industry",2],["Not yet",-0.5]]]],
29: ["Healthcare", "29-1141.00", "make a frightened person feel safe", [
  ["How much of your day is hands-on with patients?",["Most of it",5,"You held people's hands on the worst day of their lives, then finished the paperwork after your shift."],["About half",3,"Half of your day was spent with patients. The other half was spent proving it."],["Very little",-1,"You rarely met the patients, but you checked everything twice because they were real to you."]],
  ["How often do you finish your notes after your shift?",["Never",0],["Sometimes",-0.5],["Almost always",-1]]]],
31: ["Care and health support", "31-1131.00", "be the person someone waits for all day", [
  ["What takes most of your energy?",["Physical care",5,"You washed, lifted and dressed people in a way that let them keep their dignity. Your job title was assistant."],["Keeping people calm",4,"You kept people calm by staying in the room. The system cannot stay in a room."],["Records and scheduling",-1,"You kept the schedule, and you were the one who noticed when someone stopped coming."]],
  ["Do the people you care for ask for you?",["Yes, by name",4],["Sometimes",2],["Not really",0]]]],
33: ["Security and emergency services", "33-3051.00", "walk towards it", [
  ["What does a hard day look like?",["Something urgent and physical",6,"You went in while everyone else was leaving. We have no plan for who does that next."],["Difficult people",3,"You were shouted at by people who were scared, and you stayed polite."],["Hours of watching",-2,"Most nights nothing happened. That was the work."]],
  ["How often do you write reports?",["Every shift",-0.5],["Weekly",0],["Rarely",1]]]],
35: ["Food and hospitality", "35-2014.00", "remember what someone ordered on the day they got good news", [
  ["What's your busiest moment like?",["Controlled",1,"You made a full house look easy, so we assumed it was."],["Loud",3,"You worked every holiday so that other people could have theirs."],["I don't remember it afterwards",4,"You ate standing up, after everyone else had finished."]],
  ["Do you have regulars?",["Yes, and I know their orders",4],["A few",2],["No, everyone's new",0]]]],
37: ["Cleaning and grounds", "37-2011.00", "care about a room nobody will ever thank them for", [
  ["What's the hardest part to reach?",["Behind things",4],["Up high",4],["Nothing, I have a system",3]],
  ["How many people notice your work?",["Everyone, when I'm away",4,"People only noticed your work on the days you were away."],["A few",2,"A few people knew your name. They have asked where you will be."],["Nobody says so",2,"Nobody said thank you. We checked our records, and neither did we."]]]],
39: ["Personal care and leisure", "39-5012.00", "keep a secret for twenty years", [
  ["How long have your longest clients been coming to you?",["Under a year",1],["A few years",3],["Longer than some marriages",5]],
  ["How much do clients tell you about their lives?",["A little",1,"Your customers didn't say much, but they always asked for you."],["A lot",3,"People told you things they had not told their families. You never repeated them."],["Far too much",4,"You knew about the divorce before the lawyers did, and never said a word."]]]],
41: ["Sales", "41-4012.00", "be the reason a customer stays after we make a mistake", [
  ["Where do most of your deals start?",["Cold outreach",-2],["Referrals",3],["People come to us",0]],
  ["What wins the deal most often?",["Price",-1.5,"You were told to win on price, then asked why the margin was low."],["The product",0,"You explained what the product couldn't do, and they bought it because you were honest."],["They like working with me",4,"Customers bought from you, not from us. We are about to find out how true that is."]]]],
43: ["Office and administration", "43-6014.00", "know what everyone needs before they ask", [
  ["What would stop working first if you were away for a week?",["Nothing",-2,"You told us nothing would stop without you. It will stop on the second day."],["The schedule",1,"You looked after everyone's calendar except your own."],["Everything",4,"Everything stopped when you took leave, so you stopped taking it."]],
  ["How many systems do you type the same information into?",["One",0],["Two or three",-1],["I've lost count",-1.5]]]],
45: ["Farming, fishing and forestry", "45-2092.00", "look at the sky and change the plan", [
  ["What decides your day?",["The weather",5,"You planned around the weather, and carried the loss when it changed."],["The animals or crops",5,"You never took a full day off, because the animals and the crops don't."],["The order book",1,"The price of your work was set by someone who has never been here."]],
  ["How early do you start?",["Before sunrise",3],["Around 7",1],["It depends on the season",2]]]],
47: ["Construction", "47-2031.00", "look at a wall and know it isn't safe", [
  ["How often do the plans match the site?",["Usually",1,"The plans matched the site because you fixed the difference before anyone saw it."],["Sometimes",3,"When the plans were wrong, you made it work. The plans were never corrected."],["Never",5,"The plans never matched the site. You built it anyway, and your name is not on it."]],
  ["What do you rely on most?",["Tools",3],["Experience",4],["Phone calls",0]]]],
49: ["Installation and repair", "49-9071.00", "hear that something is wrong before it breaks", [
  ["What's the usual cause of the problem?",["Wear and tear",2,"You kept old equipment running for years after we stopped budgeting for it."],["Someone tried to fix it first",5,"You were always called last, after someone cheaper had tried."],["It was installed badly",3,"You spent your days repairing what someone else had been paid to do properly."]],
  ["Can you often tell what's wrong by the sound?",["Yes",5],["Sometimes",3],["No, I test everything",1]]]],
51: ["Production", "51-1011.00", "stop the line when it would be easier to say nothing", [
  ["How automated is your workplace already?",["Barely",3],["Partly",1],["Heavily",-2]],
  ["What do you do when a machine stops?",["Call maintenance",-0.5,"You reported the fault three times before the line finally stopped."],["Fix it myself",4,"You kept the line running with whatever you had, and we took that as proof it was fine."],["Know before it happens",5,"You knew a machine would fail before it did. We never asked how."]]]],
53: ["Transport and logistics", "53-3032.00", "get home safely, and make sure everyone else does too", [
  ["What slows you down most?",["Traffic",0,"You spent hours in traffic that were never counted as work."],["Finding the address",2,"You found addresses that weren't on the map by stopping to ask people."],["Waiting for someone to sign",1,"You waited an hour for a signature, and were marked late for the next stop."]],
  ["How well do you know your routes?",["I follow the map",-2],["Better than the map",4],["Different every day",2]]]],
};
// Handwritten jobs replace the field questions.
const JOBS = [
{ id: "game", match: (c,t)=>c==="15-1255.01"||/\bgames?\b/i.test(t)&&!/warden|gam(bl|ing)|attendant|farm/i.test(t), cant: "feel that it isn't fun yet, and throw away a month of work", q: [
  ["Which engine or platform do you use most?",["Unity",0],["Unreal",0],["Godot",1],["Roblox",0.5],["Our own engine",6]],
  ["Which language do you write most?",["C++",3],["C#",0],["Lua or GDScript",0.5],["Visual scripting",1],["I don't code",0]],
  ["How well do you know it?",["Still learning",-1.5,"You were still learning, mostly at night, after the work we gave you."],["Comfortable",0,"You worked every weekend before launch. The players thanked the studio."],["I've read the source code",4,"You read the engine's source code to save our deadline. The patch notes said \"various improvements\"."]],
  ["Do you write your own shaders?",["Yes, by hand",4],["I adapt ones I find",0],["No",-0.5]]] },
{ id: "dev", match: c=>/^15-125[1-4]/.test(c), cant: "say no to a deadline before it becomes everyone's weekend", q: [
  ["What do you mostly work on?",["Websites and apps",-1.5,"Moving that button took two minutes. Finding out why it broke the payments took your weekend."],["Back-end and data",0,"When your work was perfect, nobody knew you existed."],["Embedded or low-level",4,"Your code has run for years without anyone thinking about it. That was the achievement."],["Legacy systems",5,"You looked after a system nobody else would touch. We listed it as low priority."]],
  ["Who reviews your code?",["A colleague",0],["Nobody",1],["An AI already does",-2]],
  ["What do you do with an unclear request?",["Ask questions",3],["Make a best guess",0],["Build exactly what it says",-2]]] },
{ id: "research", match: c=>/^(13-1161|19-3022)/.test(c), cant: "tell when people are only being polite", q: [
  ["What kind of research do you do most?",["Surveys",-0.5],["Interviews and focus groups",4],["Desk research",-2],["Data analysis",-0.5]],
  ["What happens to your reports?",["They change decisions",3,"Your findings changed the plan. The slide said \"as we always suspected\"."],["They get presented once",0,"Your report took six weeks. It was presented once, in ten minutes, by someone else."],["I'm not sure",-1,"You never found out what happened to your reports. They are in a folder called Archive."]],
  ["How do you handle a finding the client won't like?",["Say it plainly",4],["Soften it",1],["Put it in the appendix",-0.5]]] },
{ id: "design", match: c=>/^(27-1024|15-1255\.00)/.test(c), cant: "care about a detail nobody asked for", q: [
  ["What do you design most?",["Logos and branding",1],["Apps and websites",0],["Social media content",-2],["Print and packaging",3]],
  ["How do you start a project?",["With a sketch",3],["With references",0],["With a template",-2]],
  ["What does the client usually ask for?",["A bigger logo",2,"You made the logo bigger, then smaller. Then you sent the first version again, and it was approved."],["\"Something modern\"",1,"You were asked for \"something modern\". Three weeks later, you were asked for something more classic."],["Exactly what's in the brief",-1,"You followed the brief exactly. The client then explained what they had meant."]]] },
{ id: "teach", match: c=>/^25-2/.test(c), cant: "notice the quiet one at the back", q: [
  ["What age do you teach?",["Under 7",6,"The children will ask where you went. Please suggest an answer before your last day."],["7 to 12",5,"You bought supplies for the classroom with your own money. Please leave them behind."],["13 and older",4,"At least one student stayed in school because of you. There is no field for this in the form."]],
  ["What takes up your evenings?",["Marking",-1],["Planning lessons",-0.5],["Messages from parents",2]],
  ["How often does a lesson go as planned?",["Usually",0],["Sometimes",2],["There was a wasp once",5]]] },
{ id: "nurse", match: c=>/^29-1141/.test(c), cant: "know something is wrong before the monitor does", q: [
  ["What kind of unit do you work in?",["Emergency or intensive care",6],["A ward",5],["A clinic",3],["Community or home care",5]],
  ["When do you usually get a break?",["On time",0],["Late",1],["What break?",1]],
  ["Who explains things to the family?",["Usually me",5,"You explained the news to families in words they could bear. We have no test for this."],["The doctor",1,"After the doctor left the room, the family turned and asked you what it meant."],["We share it",3,"You often stayed after your shift because someone was frightened. We never recorded the hours."]]] },
{ id: "acct", match: c=>/^(13-2011|43-3031)/.test(c), cant: "refuse to sign something that isn't right", q: [
  ["What's most of your work?",["Bookkeeping",-3,"You stayed until 11 PM to find a missing amount. The mistake was ours."],["Tax",0,"You met every deadline, including the ones we forgot to tell you about."],["Audit",1,"You asked the question nobody in the room wanted to hear. It was noted."],["Advice",3,"You advised against it twice, in writing. We went ahead."]],
  ["How do clients send you their records?",["Neatly, in software",-2],["As spreadsheets",0],["In a bag",5]],
  ["When is your worst month?",["Year end",0],["Tax season",1],["All of them",1]]] },
{ id: "support", match: c=>/^43-4051/.test(c), cant: "hear that someone is not really angry about the bill", q: [
  ["How do customers mostly reach you?",["Phone",1],["Chat or email",-2],["In person",4]],
  ["What do most people want?",["A refund",0,"You apologised every day for decisions you didn't make."],["An answer",-1.5,"You answered the same question forty times a day, and the last person still got a kind answer."],["To be heard",4,"People called to complain and ended up telling you about their day. Your calls ran long, so we marked you down."]],
  ["Do you follow a script?",["Always",-2.5],["As a guide",0],["What script?",3]]] },
{ id: "writer", match: c=>/^27-30(23|41|43)/.test(c), cant: "mean what it writes", q: [
  ["What do you write most?",["Marketing and web copy",-2],["News",1],["Fiction or poetry",3],["Technical or educational",-1]],
  ["Who decides when it's finished?",["Me",3,"You rewrote the first line nine times. Nobody noticed, which is how you knew it worked."],["An editor",1,"Your favourite paragraph was cut. It was the right decision, and it still hurt."],["The deadline",0,"You met the deadline by not sleeping. Then the deadline was moved."]],
  ["How do you feel about adverbs?",["Useful",0],["Suspicious",2],["No strong feelings",-0.5]]] },
{ id: "hr", match: c=>/^(13-1071|11-3121)/.test(c), cant: "give someone bad news and stay in the room", q: [
  ["What fills most of your week?",["Hiring",-0.5,"You read every application, including the ones the system had already rejected."],["Employee issues",4,"People came to your office to cry. You bought the tissues yourself."],["Policies and paperwork",-2,"You rewrote this template last year to make it kinder. We shortened it."]],
  ["Who comes to you with problems?",["Employees",3],["Managers",2],["Everyone",4]],
  ["How do you usually deliver bad news?",["In person",3],["By video call",0],["By letter",-1]]] },
];
