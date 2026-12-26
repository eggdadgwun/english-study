/* OSSLT 연습: 지문 4종(뉴스·정보·대화·실화) 읽기 23문항 + 쓰기 12문항 + 100단어 답 + 의견 에세이.
   문항 수와 시간은 EQAO 안내를 따랐고, 글과 문제는 모두 새로 썼습니다. 세션별 배치는 연습용입니다. */
(function (G) {
  const MS = G.MS;
  const part = text => { const u = MS.read(text.trim(), { osslt: true }); return u; };
  MS.osslt = {
    news: part(`
@ os-news | 10 | 📰 | 뉴스 기사 | News Report
P news | Repair Café Gives Broken Things a Second Life
On the first Saturday of every month, the basement of the Pinecrest Library fills with broken toasters, silent radios and bicycles with flat tires. Few of them leave in the same condition.
The Repair Café opened in October with six volunteers. It now has thirty-one. Visitors bring in damaged items and sit beside a volunteer while the two of them try to fix the problem together. There is no charge.
“We don’t run a drop-off service,” said founder Grace Lindqvist, a retired electrician. “You sit down, you hold the flashlight, and you learn something.”
Since the café opened, volunteers have repaired 412 of the 540 items that were brought in. Lindqvist keeps the record on a chalkboard beside the door, including the failures.
Omar Said, 15, first came with a lamp that had belonged to his grandfather. He now volunteers every month and has a waiting list for headphone repairs. “I used to think that things just died,” he said. “Now I think they’re asking a question.”
Not all businesses were pleased at first. Repair shop owner Helen Marsh worried that she would lose customers. Instead, she says, the café sends her the jobs that are too difficult for volunteers. “I’m busier than last year,” she said.
The library has offered the group a second room, starting in the spring.
Q1 How often does the Repair Café take place? | Once a month | Once a week | Every Saturday | Twice a year | 첫 문장에 "the first Saturday of every month". // It meets on the first Saturday of every month.
Q1 How many items have been repaired? | 412 | 540 | 31 | 128 | 540개 중 412개예요. // 412 of the 540 items.
Q2 What does Grace mean by “We don’t run a drop-off service”? | Visitors must take part in the repair | Items cannot be left at the library door | The café will not accept bicycles | Volunteers deliver items to homes | 옆에 앉아 함께 고쳐야 해요. // Visitors sit down, help and learn.
Q2 What does the list that includes “the failures” suggest about Grace? | She values honesty | She is disappointed in the volunteers | She has a poor memory | She wants to close the café | 실패도 숨기지 않아요. // She records failures openly.
Q3 How do Helen Marsh’s comments affect the report? | They show an unexpected benefit for a local business | They prove that the café is too expensive for most visitors | They suggest that volunteers are careless | They explain how to repair a lamp | 걱정과 달리 손님이 늘었어요. // She feared losses but became busier.
`),
    info: part(`
@ os-info | 10 | 🦉 | 정보 문단 | Information Paragraph
P info | Silent Flight
Most birds can be heard when they fly. Air rushes over their wings and breaks into small, noisy swirls. Many owls, however, can pass over a field in near silence, and the secret lies in their feathers. The front edge of an owl’s wing has a stiff fringe, like the teeth of a comb, which breaks the rushing air into smaller streams. The back edge is soft and ragged, so the air leaves the wing gently. A velvety surface on top absorbs much of the sound that is left. Silence helps an owl in two ways. Its prey does not hear it coming, and the owl can still hear the prey, even a mouse moving under snow. Engineers have taken notice. By adding comb-like or ragged edges to the blades of fans and wind turbines, they hope to make machines that work just as well but bother their neighbours less.
Q1 What is the front edge of an owl’s wing compared to? | The teeth of a comb | A soft sheet of velvet | A wind turbine | A small stream | 지문에 "like the teeth of a comb" 라고 나와요. // It is stated directly.
Q1 What does the velvety surface do? | It absorbs sound | It keeps the owl warm | It breaks the air into streams | It attracts prey | 남은 소리를 흡수해요. // It absorbs much of the remaining sound.
Q2 Why is silence useful for the owl’s own hearing? | Its wings do not cover the sounds of prey | It can sing while it flies | It no longer needs to use its eyes to hunt at night | It can hear other owls far away | 자기 날갯소리가 없으니 먹이 소리가 들려요. // Noisy wings would hide the sound of prey.
Q2 What does “Engineers have taken notice” mean? | Engineers want to use the owl’s design | Engineers are worried about owls | Engineers have put up signs to protect owls | Engineers are studying mice | 올빼미 날개를 기계에 응용하려 해요. // They hope to copy the design.
Q3 How is the paragraph organized? | It explains a feature, its benefits and a use | It tells a story in order of time | It compares two kinds of owls | It lists several problems without any solutions | 특징 → 이점 → 응용 순서예요. // It moves from feature to benefit to application.
Q3 Who would find this paragraph most useful? | A student researching designs from nature | A person buying a pet bird | A farmer who wants to remove mice from a field | A traveller planning a trip | 자연에서 배운 설계를 보여 줘요. // It links nature to engineering.
`),
    dialogue: part(`
@ os-dialogue | 10 | 💬 | 대화 | Dialogue
P dialogue | The Group Project
Maya: Can we talk before class? It’s about the slides.
Lucas: Sure. They look great, by the way. You must have worked all night.
Maya: I did. That’s sort of the problem.
Lucas: Oh. I thought you wanted to do them. You said, “I’ll handle it.”
Maya: I said that on Monday, after nobody had answered my messages for three days.
Lucas: I saw them. I just didn’t know anything about coral reefs, and everyone else sounded so sure. I figured I would only slow you down.
Maya: Nobody sounded sure, Lucas. Nobody sounded like anything. It was only me, talking to myself.
Lucas: When you put it like that, it’s pretty bad.
Maya: I don’t need you to be an expert. I need someone to say, “I don’t get this part.” Then at least there would be two of us.
Lucas: Okay. I don’t get slide six.
Maya: Honestly? Neither do I. I copied the graph and hoped that no one would ask.
Lucas: Then let’s start there. We’ve got twenty minutes, and I’m bringing the bad questions.
Q1 What is the topic of the project? | Coral reefs | Group work | Graph design | Ocean travel | 루카스의 말에 나와요. // Lucas mentions coral reefs.
Q1 How long had Maya’s messages gone unanswered? | Three days | One night | Twenty minutes | A week | 지문에 "for three days" 라고 나와요. // Maya says it directly.
Q2 Why did Lucas stay silent? | He was embarrassed that he did not understand | He was angry with Maya | He had already finished his own part of the slides | He had lost his phone | 방해만 될까 봐 말하지 못했어요. // He thought he would only slow her down.
Q2 What does Maya mean by “Then at least there would be two of us”? | She wants company in not understanding | She wants a smaller group | She plans to ask a teacher to join the group | She thinks two slides are enough | 모르는 것도 함께하면 낫다는 뜻이에요. // Sharing confusion is better than being alone.
Q2 How has Lucas changed by the end? | He is ready to take part honestly | He has become an expert on reefs | He has decided to leave the group | He is still hiding his feelings | 모르는 것을 인정하고 함께해요. // He admits what he does not know and joins in.
Q3 What is the main message of the dialogue? | Admitting confusion can help a team | Good slides take all night | Graphs should never be copied | Experts always make the best project partners | 솔직한 질문이 협력의 시작이에요. // Honest questions make teamwork possible.
`),
    narrative: part(`
@ os-narrative | 10 | 🛶 | 실화 이야기 | Real-Life Narrative
P narrative | Learning to Float
At fifty-eight, my father decided to learn how to swim.
He had driven a delivery truck past the same lake for twenty-six years. He had taught me to swim there, in his own way, by standing on the dock in his work boots and shouting instructions that he had read in a library book. It never crossed my mind that he couldn’t do it himself.
“You could have told me,” I said, when I found the registration form on the fridge.
“You would have been scared,” he said. “A kid shouldn’t be in the water thinking that nobody can come in after her.”
The other beginners were seven years old. On the first night, he sat among them on the edge of the pool in a pair of enormous orange shorts, and he listened to the instructor as though she were explaining the engine of a plane.
Floating was the hardest part. He was a man who carried things, and he did not know how to be carried. Week after week, he folded in the middle and sank. The seven-year-olds cheered for him anyway.
In the ninth week, I came early. He was on his back in the shallow end, his eyes closed and his arms open. He was not doing anything at all.
I stood at the side in my winter boots. I didn’t shout a single instruction.
Q1 How old was the father when he took lessons? | Fifty-eight | Twenty-six | Thirty-eight | Seven | 첫 문장이에요. // See the first sentence.
Q1 How had the father learned what to teach his daughter? | From a library book | From an instructor | From his own father | From a video | 도서관 책에서 읽은 것이었어요. // He had read it in a library book.
Q2 Why did the father hide the fact that he could not swim? | He did not want his daughter to be afraid | He was training for a race | He had forgotten to mention it | He thought that she would laugh at him for years | 구해 줄 사람이 없다는 걸 알면 무서울 테니까요. // He wanted her to feel safe.
Q2 What does “he did not know how to be carried” suggest? | He found it hard to accept support | He was much too heavy to float in the water | He disliked his job | He had never been in a truck | 늘 책임을 지던 사람이라 기대는 법을 몰라요. // He was used to supporting others.
Q3 Why does the narrator mention her winter boots? | To mirror her father on the dock in his work boots | To show that the pool was cold | To explain why she arrived early | To suggest that she had never learned how to swim | 부두에 서 있던 아버지와 역할이 바뀌었어요. // Their roles have been reversed.
Q3 What is the best statement of the theme? | It is never too late to trust and to learn | Swimming is the best exercise | Parents should never keep secrets from their children | Children learn faster than adults | 늦은 나이에도 배우고 몸을 맡길 수 있어요. // He learns to let go at fifty-eight.
`),
    writingA: part(`
@ os-wa | 10 | ✏️ | 쓰기 문항 A | Writing Skills A
G Which sentence would make the best opening for a paragraph about the benefits of walking to school? | Walking to school improves both health and concentration. | My shoes are blue and comfortable. | There are many ways to travel. | In conclusion, walking is good. | 문단 전체를 이끄는 주제문이에요. // It states the main idea of the paragraph.
G Which sentence does NOT belong? (1) Bees pollinate many crops. (2) Without them, some fruits would be scarce. (3) My uncle is afraid of bees. (4) Farmers therefore protect their hives. | Sentence 3 | Sentence 1 | Sentence 2 | Sentence 4 | 개인 이야기는 벌의 역할과 관계없어요. // It does not support the topic of pollination.
G Choose the best way to combine: The rink was closed. We played in the park. | Because the rink was closed, we played in the park. | The rink was closed, we played in the park. | The rink was closed because we played in the park. | Although the rink was closed, but we played in the park. | 원인·결과를 올바르게 이었어요. // It shows cause and effect correctly.
G Which sentence is correct? | Everyone has finished their work. | Everyone have finished their work. | Everyone are finished they’re work. | Everyone has finish there work. | everyone은 단수 동사와 쓰고, 소유는 their예요. // "Everyone" takes a singular verb.
G Which sentence uses commas correctly? | We packed tents, food, and maps. | We packed, tents food and maps. | We packed tents food, and, maps. | We, packed tents, food and maps. | 나열하는 말 사이에 쉼표를 써요. // Use commas between items in a list.
G Choose the best word: The coach gave us some useful ___. | advice | advise | advises | advised | 명사는 advice, 동사는 advise예요. // "Advice" is the noun.
`),
    writingB: part(`
@ os-wb | 10 | 🖋️ | 쓰기 문항 B | Writing Skills B
G What is the best order? (1) As a result, the class raised $300. (2) Grade 10 students wanted to help the food bank. (3) They organized a bake sale. | 2, 3, 1 | 1, 2, 3 | 3, 1, 2 | 2, 1, 3 | 목적 → 행동 → 결과 순서예요. // Goal, action, result.
G Which detail best supports “Our library should stay open later”? | Every table was full at closing time on ten days last month. | The library has a red roof. | Libraries are found in many cities. | I once lost a book there. | 구체적이고 확인할 수 있는 근거예요. // It is specific and relevant.
G Which transition fits? “Electric buses are quiet. ___, they cost more to buy.” | On the other hand | Similarly | As a result | For example | 장점 뒤에 단점이 오므로 대조예요. // The second sentence contrasts with the first.
G Which sentence is correct? | She and I were chosen. | Her and me were chosen. | Me and her was chosen. | She and me were chosen. | 주어 자리에는 she와 I를 써요. // Use subject pronouns.
G Which sentence is written correctly? | The dogs’ leashes are by the door. (two dogs) | The dogs leashe’s are by the door. (two dogs) | The dog’s leashes is by the door. (two dogs) | The dogs leashes’ are by the door. (two dogs) | 복수의 소유는 s 뒤에 아포스트로피예요. // For a plural owner, add the apostrophe after the s.
G Which is the best closing sentence for an essay in favour of school gardens? | A small garden can teach lessons that no textbook can. | There are also some worms. | Next, I will describe the tools. | That is all I have to say. | 주장을 새롭게 마무리해요. // It returns to the main idea in a fresh way.
`),
    response: { q: MS.L('리페어 카페는 지역 사회에 어떤 도움이 되나요? 기사의 구체적인 내용을 들어 100단어 이내로 답하세요.', 'How does the Repair Café benefit the community? Use specific details from the news report. Maximum 100 words.'),
      model: ['The Repair Café helps the community by reducing waste, teaching skills and connecting people. Volunteers have already fixed 412 items that might have been thrown away. Because visitors must “hold the flashlight” and take part, they learn how to make repairs themselves. Omar, for example, arrived with his grandfather’s lamp and now repairs headphones for others. Even local business benefits, since Helen Marsh receives the difficult jobs and is “busier than last year.” The café therefore repairs more than objects; it builds confidence and cooperation.'] },
    essay: { q: MS.L('다음 주제에 대한 의견 에세이를 쓰세요: 십 대는 방학에 아르바이트를 해야 할까요? (서론·본론·결론, 세 문단 이상, 최대 500단어)', 'Write an essay expressing an opinion on the following topic: Should teenagers work during their school holidays? (Three or more paragraphs, maximum 500 words)'),
      model: ['Last summer I learned more behind the counter of a bakery than I expected to learn anywhere. Teenagers who are able to do so should work for at least part of their holidays, because a job teaches responsibility, builds confidence and makes money meaningful.',
        'First, a job teaches responsibility in a way that chores do not. When I slept in on my third day, my manager did not lecture me. She simply told me that a customer had waited in the rain because the door was locked. I have not been late since. At school, my lateness affects my own marks. At work, it affects other people.',
        'Second, dealing with customers builds confidence. I used to rehearse phone calls before I made them. After a month of answering questions about bread, I could speak to strangers without planning every word. This skill helped me again in September, when I had to present a project to my class.',
        'Finally, earning money changes how a person spends it. A pair of shoes that costs $120 looks different when it equals eight hours of standing. My friends who work compare prices, save for goals and argue less with their parents about allowances.',
        'Some people say that teenagers need their holidays to rest. They are right that rest matters, and nobody should work every day of the summer. However, a part-time job of two or three days a week leaves plenty of time for friends and sleep.',
        'In conclusion, holiday jobs give young people lessons that last longer than the pay. For most teenagers, a few early mornings are a fair price for that.'] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
