"""Built-in starter quizzes. Seeded once, on first run."""

from __future__ import annotations

from .service import create_quiz_record

SEED_QUIZZES: list[dict] = [
    {
        "id": "the-living-world",
        "title": "The Living World",
        "description": "Hearts, leaves, and distant planets — a quick tour of the science all around us.",
        "category": "Science",
        "difficulty": "easy",
        "questions": [
            {
                "prompt": "Which organ pumps blood around the human body?",
                "options": ["The liver", "The heart", "The lungs", "The kidneys"],
                "answer": 1,
                "explanation": "The heart is a muscular pump that pushes blood through arteries and veins to deliver oxygen and nutrients throughout the body.",
            },
            {
                "prompt": "Which gas do plants primarily absorb from the air for photosynthesis?",
                "options": ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
                "answer": 2,
                "explanation": "Plants take in carbon dioxide through tiny pores called stomata and combine it with water and sunlight to make sugars, releasing oxygen along the way.",
            },
            {
                "prompt": "Which planet is known as the Red Planet?",
                "options": ["Venus", "Jupiter", "Mercury", "Mars"],
                "answer": 3,
                "explanation": "Mars looks red because its dusty surface is rich in iron oxide — essentially rust.",
            },
            {
                "prompt": "What is the largest mammal on Earth?",
                "options": ["The African elephant", "The blue whale", "The giraffe", "The orca"],
                "answer": 1,
                "explanation": "The blue whale is the largest animal known to have ever lived, reaching lengths of around 30 metres and weighing up to 180 tonnes.",
            },
            {
                "prompt": "Which part of a plant absorbs most of the water and minerals from the soil?",
                "options": ["The leaves", "The stem", "The flowers", "The roots"],
                "answer": 3,
                "explanation": "Roots anchor the plant and draw in water and dissolved minerals from the soil, which are then carried upward through the stem.",
            },
        ],
    },
    {
        "id": "around-the-globe",
        "title": "Around the Globe",
        "description": "Oceans, mountains, capitals, and deserts. How well do you know this pale blue dot?",
        "category": "Geography",
        "difficulty": "medium",
        "questions": [
            {
                "prompt": "Which is the largest ocean on Earth?",
                "options": ["The Atlantic Ocean", "The Indian Ocean", "The Pacific Ocean", "The Arctic Ocean"],
                "answer": 2,
                "explanation": "The Pacific covers more than 165 million square kilometres — larger than all of Earth's land combined.",
            },
            {
                "prompt": "Which mountain range runs along the western edge of South America?",
                "options": ["The Alps", "The Andes", "The Rockies", "The Urals"],
                "answer": 1,
                "explanation": "The Andes stretch roughly 7,000 kilometres down the western side of South America, making them the longest continental mountain range in the world.",
            },
            {
                "prompt": "What is the capital of Australia?",
                "options": ["Sydney", "Melbourne", "Perth", "Canberra"],
                "answer": 3,
                "explanation": "Canberra was purpose-built as a compromise between rivals Sydney and Melbourne and became the capital in 1913.",
            },
            {
                "prompt": "Which African country has the largest population?",
                "options": ["Egypt", "South Africa", "Nigeria", "Ethiopia"],
                "answer": 2,
                "explanation": "Nigeria is home to well over 200 million people, making it the most populous country in Africa.",
            },
            {
                "prompt": "Which desert is the largest hot desert in the world?",
                "options": ["The Gobi", "The Kalahari", "The Mojave", "The Sahara"],
                "answer": 3,
                "explanation": "The Sahara covers around 9 million square kilometres of North Africa. Only the polar deserts of Antarctica and the Arctic are larger.",
            },
        ],
    },
    {
        "id": "how-tech-works",
        "title": "How Tech Works",
        "description": "From a stack of plates to the language of the web — the ideas behind the machines.",
        "category": "Technology",
        "difficulty": "medium",
        "questions": [
            {
                "prompt": "In computing, what does HTTP stand for?",
                "options": ["High Transfer Text Protocol", "Hypertext Transfer Protocol", "Hyperlink Transmission Type", "Host Transfer Text Process"],
                "answer": 1,
                "explanation": "HTTP stands for Hypertext Transfer Protocol. It is the set of rules browsers and web servers use to request and deliver pages.",
            },
            {
                "prompt": "Which data structure follows a last in, first out order?",
                "options": ["A queue", "A stack", "A linked list", "A binary tree"],
                "answer": 1,
                "explanation": "A stack works like a pile of plates: the last item you push on top is the first one you pop off. A queue, by contrast, is first in, first out.",
            },
            {
                "prompt": "Who is widely credited with publishing the first algorithm intended to be carried out by a machine?",
                "options": ["Grace Hopper", "Alan Turing", "Ada Lovelace", "Tim Berners-Lee"],
                "answer": 2,
                "explanation": "Ada Lovelace wrote extensive notes on Charles Babbage's Analytical Engine in the 1840s, including a method for computing Bernoulli numbers that is considered the first published computer algorithm.",
            },
            {
                "prompt": "What does CPU stand for?",
                "options": ["Central Processing Unit", "Computer Power Unit", "Core Program Utility", "Central Peripheral Unit"],
                "answer": 0,
                "explanation": "The Central Processing Unit is the part of a computer that carries out instructions — fetching, decoding, and executing them billions of times a second.",
            },
            {
                "prompt": "Which language is used to style the appearance of web pages?",
                "options": ["HTML", "Python", "SQL", "CSS"],
                "answer": 3,
                "explanation": "CSS, or Cascading Style Sheets, controls colours, layout, fonts, and spacing. HTML provides structure and JavaScript adds behaviour.",
            },
        ],
    },
    {
        "id": "turning-points",
        "title": "Turning Points",
        "description": "Walls that came down, stones that unlocked a language, and other moments that changed everything.",
        "category": "History",
        "difficulty": "hard",
        "questions": [
            {
                "prompt": "Which wall fell in 1989, becoming a symbol of the end of the Cold War?",
                "options": ["Hadrian's Wall", "The Great Wall of China", "The Berlin Wall", "The Western Wall"],
                "answer": 2,
                "explanation": "The Berlin Wall fell on the night of 9 November 1989 after nearly 28 years of dividing the city. Germany reunified the following year.",
            },
            {
                "prompt": "Who was the first woman to win a Nobel Prize?",
                "options": ["Marie Curie", "Rosalind Franklin", "Ada Lovelace", "Dorothy Hodgkin"],
                "answer": 0,
                "explanation": "Marie Curie won the Nobel Prize in Physics in 1903, sharing it with her husband Pierre and Henri Becquerel. She later won a second Nobel Prize in Chemistry in 1911.",
            },
            {
                "prompt": "The Rosetta Stone was the key to deciphering which writing system?",
                "options": ["Linear B", "Cuneiform", "Sanskrit", "Egyptian hieroglyphs"],
                "answer": 3,
                "explanation": "Carved in 196 BCE, the Rosetta Stone repeated the same decree in three scripts. That gave scholars like Jean-François Champollion the clues they needed to crack Egyptian hieroglyphs.",
            },
            {
                "prompt": "Which empire was ruled from Constantinople until the city fell in 1453?",
                "options": ["The Roman Empire", "The Byzantine Empire", "The Ottoman Empire", "The Persian Empire"],
                "answer": 1,
                "explanation": "The Byzantine Empire, the eastern continuation of the Roman Empire, ruled from Constantinople until Ottoman forces captured the city in 1453.",
            },
            {
                "prompt": "The Magna Carta was sealed by which English king in 1215?",
                "options": ["King Henry the Eighth", "King Richard the Lionheart", "King John", "King Edward the First"],
                "answer": 2,
                "explanation": "King John agreed to the Magna Carta at Runnymede in June 1215 after a revolt by his barons. It established the principle that even the monarch was subject to the law.",
            },
        ],
    },
    {
        "id": "sound-and-stage",
        "title": "Sound & Stage",
        "description": "Symphonies, canvases, and four famous strings. Test your ear for the arts.",
        "category": "Arts",
        "difficulty": "medium",
        "questions": [
            {
                "prompt": "Who composed the Ninth Symphony, which includes the famous 'Ode to Joy'?",
                "options": ["Wolfgang Amadeus Mozart", "Ludwig van Beethoven", "Johann Sebastian Bach", "Franz Schubert"],
                "answer": 1,
                "explanation": "Beethoven completed his Ninth Symphony in 1824. Its final movement sets Schiller's poem 'Ode to Joy' to music, and the tune is now the anthem of the European Union.",
            },
            {
                "prompt": "Which art movement is the painter Salvador Dalí most closely associated with?",
                "options": ["Cubism", "Impressionism", "Surrealism", "Baroque"],
                "answer": 2,
                "explanation": "Dalí was a leading figure of Surrealism, famous for dreamlike scenes such as 'The Persistence of Memory', with its melting clocks.",
            },
            {
                "prompt": "How many strings does a standard violin have?",
                "options": ["Four", "Five", "Six", "Three"],
                "answer": 0,
                "explanation": "A violin has four strings, tuned from lowest to highest to G, D, A, and E.",
            },
            {
                "prompt": "Who painted the ceiling of the Sistine Chapel?",
                "options": ["Leonardo da Vinci", "Raphael", "Michelangelo", "Sandro Botticelli"],
                "answer": 2,
                "explanation": "Michelangelo painted the Sistine Chapel ceiling between 1508 and 1512. Its centrepiece, 'The Creation of Adam', is one of the most recognised images in Western art.",
            },
            {
                "prompt": "Which instrument has 88 keys on a standard full-size model?",
                "options": ["The organ", "The harp", "The accordion", "The piano"],
                "answer": 3,
                "explanation": "A standard modern piano has 88 keys: 52 white keys and 36 black keys, spanning just over seven octaves.",
            },
        ],
    },
    {
        "id": "mind-benders",
        "title": "Mind Benders",
        "description": "Riddles, sequences, and one very fast race. Slow down and think sideways.",
        "category": "Logic",
        "difficulty": "medium",
        "questions": [
            {
                "prompt": "If all Bloops are Razzies, and all Razzies are Lazzies, then all Bloops are definitely what?",
                "options": ["Razzies only", "Lazzies", "Neither", "Both, but only sometimes"],
                "answer": 1,
                "explanation": "Every Bloop is a Razzy, and every Razzy is a Lazzy. By chaining the two statements together, every Bloop must be a Lazzy.",
            },
            {
                "prompt": "Which number comes next in the sequence: 2, 6, 12, 20, 30, ?",
                "options": ["36", "40", "42", "44"],
                "answer": 2,
                "explanation": "Each step adds the next even number: plus 4, plus 6, plus 8, plus 10. The next step is plus 12, giving 42.",
            },
            {
                "prompt": "A farmer has 17 sheep. All but 9 run away. How many sheep remain?",
                "options": ["8", "9", "17", "0"],
                "answer": 1,
                "explanation": "'All but 9' means every sheep except 9 ran away, so 9 sheep remain.",
            },
            {
                "prompt": "You are running a race and you overtake the person in second place. What position are you in now?",
                "options": ["First", "Second", "Third", "Last"],
                "answer": 1,
                "explanation": "You take the spot of the runner you passed. Since they were in second place, you are now in second — not first.",
            },
            {
                "prompt": "Which one does not belong with the others: Apple, Banana, Carrot, Mango?",
                "options": ["Apple", "Banana", "Carrot", "Mango"],
                "answer": 2,
                "explanation": "Carrot is a vegetable; apple, banana, and mango are all fruits.",
            },
        ],
    },
]


def seed_if_needed(conn) -> bool:
    """Insert starter quizzes once. Returns True if seeding happened."""
    row = conn.execute("SELECT value FROM meta WHERE key = 'seeded'").fetchone()
    if row is not None:
        return False
    existing = conn.execute("SELECT COUNT(*) AS count FROM quizzes").fetchone()["count"]
    if existing == 0:
        for quiz in SEED_QUIZZES:
            create_quiz_record(conn, quiz, quiz_id=quiz["id"])
    conn.execute(
        "INSERT INTO meta (key, value) VALUES ('seeded', '1') "
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    )
    return True