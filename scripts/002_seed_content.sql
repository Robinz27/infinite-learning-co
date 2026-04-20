-- =============================================================
-- Seed: subjects, videos, articles, questions
-- Idempotent via slug/title checks where practical.
-- =============================================================

-- Subjects
insert into public.subjects (slug, name, description, icon, accent, order_index)
values
  ('math', 'คณิตศาสตร์', 'พื้นฐานคณิตศาสตร์ที่สำคัญสำหรับการเรียน', 'sigma', 'blue', 1),
  ('coding', 'เขียนโค้ด', 'พื้นฐานการเขียนโปรแกรม เริ่มจากศูนย์', 'code', 'emerald', 2)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  accent = excluded.accent,
  order_index = excluded.order_index;

-- Clear existing content-related rows to avoid duplicates on re-run
delete from public.questions;
delete from public.videos;
delete from public.articles;

-- ============================================================
-- MATH
-- ============================================================
with s as (select id from public.subjects where slug = 'math')
insert into public.videos (subject_id, title, description, video_url, duration, order_index)
select s.id, v.title, v.description, v.video_url, v.duration, v.order_index
from s,
(values
  ('พีชคณิตเบื้องต้น: สมการเชิงเส้น', 'เรียนรู้วิธีแก้สมการเชิงเส้นตัวแปรเดียวอย่างเป็นขั้นตอน', 'https://www.youtube.com/embed/NybHckSEQBI', '8:24', 1),
  ('ฟังก์ชันและกราฟ', 'เข้าใจฟังก์ชัน โดเมน เรนจ์ และการวาดกราฟเบื้องต้น', 'https://www.youtube.com/embed/52tpYl2tTqk', '10:12', 2)
) as v(title, description, video_url, duration, order_index);

with s as (select id from public.subjects where slug = 'math')
insert into public.articles (subject_id, title, description, slides, order_index)
select s.id, a.title, a.description, a.slides::jsonb, a.order_index
from s,
(values
  (
    'ทฤษฎีบทพีทาโกรัส',
    'ความสัมพันธ์ระหว่างด้านของสามเหลี่ยมมุมฉาก',
    '[
      {"title":"ทฤษฎีบทพีทาโกรัสคืออะไร?","body":"ในสามเหลี่ยมมุมฉาก ผลบวกของกำลังสองของด้านประกอบมุมฉากทั้งสอง จะเท่ากับกำลังสองของด้านตรงข้ามมุมฉาก (ด้านที่ยาวที่สุด)"},
      {"title":"สูตร","body":"ถ้า a และ b คือความยาวด้านประกอบมุมฉาก และ c คือด้านตรงข้ามมุมฉาก จะได้: a² + b² = c²"},
      {"title":"ตัวอย่าง","body":"ถ้าสามเหลี่ยมมีด้าน 3 และ 4 ด้านตรงข้ามมุมฉากคือ √(9+16) = √25 = 5"},
      {"title":"ใช้เมื่อไหร่?","body":"ใช้หาระยะทางระหว่างจุดสองจุดบนระนาบ การออกแบบสิ่งก่อสร้าง งานวิศวกรรม และแม้แต่ในเกมคอมพิวเตอร์"}
    ]',
    1
  ),
  (
    'เศษส่วนและทศนิยม',
    'พื้นฐานการแปลงและคำนวณเศษส่วน',
    '[
      {"title":"เศษส่วนคืออะไร?","body":"เศษส่วนคือการแบ่งของเป็นส่วนเท่า ๆ กัน เช่น 1/2 หมายถึงแบ่งเป็น 2 ส่วนและหยิบมา 1 ส่วน"},
      {"title":"การบวกเศษส่วน","body":"ถ้าส่วนเท่ากัน บวกเศษได้เลย เช่น 1/5 + 2/5 = 3/5 ถ้าส่วนไม่เท่ากัน ต้องทำส่วนให้เท่ากันก่อน"},
      {"title":"แปลงเป็นทศนิยม","body":"เอาเศษหารส่วน เช่น 1/4 = 0.25 และ 3/4 = 0.75"},
      {"title":"เคล็ดลับ","body":"จำไว้ว่า 1/2=0.5, 1/4=0.25, 1/5=0.2, 1/10=0.1 จะช่วยคำนวณในใจได้เร็ว"}
    ]',
    2
  )
) as a(title, description, slides, order_index);

-- Math questions — quiz (easy/medium) linked to videos/articles
with s as (select id from public.subjects where slug = 'math'),
v1 as (select id from public.videos where title = 'พีชคณิตเบื้องต้น: สมการเชิงเส้น'),
v2 as (select id from public.videos where title = 'ฟังก์ชันและกราฟ'),
a1 as (select id from public.articles where title = 'ทฤษฎีบทพีทาโกรัส'),
a2 as (select id from public.articles where title = 'เศษส่วนและทศนิยม')
insert into public.questions (subject_id, video_id, article_id, kind, difficulty, question, options, correct_index, explanation)
values
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'ถ้า 2x + 3 = 11 แล้ว x มีค่าเท่าไหร่?',
   '["2","4","5","8"]'::jsonb, 1,
   'ย้าย 3 ไปอีกข้างได้ 2x = 11 - 3 = 8 แล้วหารด้วย 2 ได้ x = 4'),
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'ขั้นตอนแรกในการแก้ 3x - 5 = 10 คืออะไร?',
   '["หารด้วย 3","คูณทั้งสองข้างด้วย 3","บวก 5 ทั้งสองข้าง","ลบ 5 ทั้งสองข้าง"]'::jsonb, 2,
   'เราต้องแยก 3x ไว้ข้างเดียว จึงบวก 5 ทั้งสองข้างก่อน ได้ 3x = 15 แล้วค่อยหารด้วย 3'),
  ((select id from s), (select id from v2), null, 'quiz', 2,
   'ถ้า f(x) = 2x + 1 แล้ว f(3) เท่ากับเท่าไหร่?',
   '["5","6","7","9"]'::jsonb, 2,
   'แทนค่า x = 3 ได้ f(3) = 2(3) + 1 = 6 + 1 = 7'),
  ((select id from s), null, (select id from a1), 'quiz', 1,
   'สามเหลี่ยมมุมฉากด้านประกอบมุมฉาก 6 และ 8 ด้านตรงข้ามมุมฉากยาวเท่าไหร่?',
   '["10","12","14","16"]'::jsonb, 0,
   '6² + 8² = 36 + 64 = 100 ดังนั้นด้านตรงข้ามมุมฉาก = √100 = 10'),
  ((select id from s), null, (select id from a2), 'quiz', 1,
   '1/2 + 1/4 เท่ากับเท่าไหร่?',
   '["1/6","2/6","3/4","1/8"]'::jsonb, 2,
   'ทำส่วนให้เท่ากัน 1/2 = 2/4 แล้ว 2/4 + 1/4 = 3/4');

-- Math test — harder questions
with s as (select id from public.subjects where slug = 'math')
insert into public.questions (subject_id, kind, difficulty, question, options, correct_index, explanation)
select (select id from s), 'test', 3, q.question, q.options::jsonb, q.correct_index, q.explanation
from (values
  (
    'ถ้า f(x) = x² - 4x + 3 แล้ว f(x) = 0 ที่ค่าใดบ้าง?',
    '["x = 1, 2","x = 1, 3","x = -1, 3","x = -1, -3"]',
    1,
    'แยกตัวประกอบได้ (x-1)(x-3) = 0 ดังนั้น x = 1 หรือ x = 3'
  ),
  (
    'ถ้ามุมในสามเหลี่ยมคือ 40° และ 70° มุมที่เหลือกี่องศา?',
    '["60°","70°","80°","90°"]',
    1,
    'ผลรวมมุมภายในสามเหลี่ยมเท่ากับ 180° ดังนั้น 180 - 40 - 70 = 70°'
  ),
  (
    'ผลเฉลยของ x² = 49 คือ?',
    '["x = 7","x = -7","x = ±7","x = 49"]',
    2,
    'กำลังสองของ 7 และ -7 ต่างให้ 49 ดังนั้น x = ±7 รากที่สองต้องพิจารณาทั้งค่าบวกและลบ'
  ),
  (
    'ถ้า 2^x = 32 แล้ว x เท่ากับเท่าไหร่?',
    '["3","4","5","6"]',
    2,
    '32 = 2 × 2 × 2 × 2 × 2 = 2⁵ ดังนั้น x = 5'
  )
) as q(question, options, correct_index, explanation);

-- ============================================================
-- CODING
-- ============================================================
with s as (select id from public.subjects where slug = 'coding')
insert into public.videos (subject_id, title, description, video_url, duration, order_index)
select s.id, v.title, v.description, v.video_url, v.duration, v.order_index
from s,
(values
  ('เริ่มต้นกับ JavaScript: ตัวแปรและชนิดข้อมูล', 'เรียนรู้ let, const และชนิดข้อมูลพื้นฐาน', 'https://www.youtube.com/embed/W6NZfCO5SIk', '12:05', 1),
  ('Loop และเงื่อนไข', 'เข้าใจ for, while และ if-else', 'https://www.youtube.com/embed/Kh14SyDd7N0', '9:34', 2)
) as v(title, description, video_url, duration, order_index);

with s as (select id from public.subjects where slug = 'coding')
insert into public.articles (subject_id, title, description, slides, order_index)
select s.id, a.title, a.description, a.slides::jsonb, a.order_index
from s,
(values
  (
    'ฟังก์ชันใน JavaScript',
    'เขียนฟังก์ชันเพื่อนำกลับมาใช้ซ้ำ',
    '[
      {"title":"ฟังก์ชันคืออะไร?","body":"ฟังก์ชันคือบล็อกของโค้ดที่ถูกตั้งชื่อและเรียกใช้ซ้ำได้ ช่วยลดการเขียนโค้ดซ้ำ ๆ และทำให้โปรแกรมอ่านง่ายขึ้น"},
      {"title":"การประกาศฟังก์ชัน","body":"function greet(name) { return ''Hello, '' + name; } เรียกใช้ด้วย greet(''World'') จะได้ ''Hello, World''"},
      {"title":"Arrow Function","body":"const add = (a, b) => a + b; ทำหน้าที่เหมือนฟังก์ชันปกติแต่เขียนสั้นกว่า เหมาะกับฟังก์ชันสั้น ๆ"},
      {"title":"เมื่อไหร่ควรใช้?","body":"ใช้เมื่อมีโค้ดที่ทำงานซ้ำ ๆ หลายที่ หรือเมื่อต้องการแยกความรับผิดชอบของโค้ดให้ชัดเจน"}
    ]',
    1
  ),
  (
    'Array กับการจัดการข้อมูล',
    'ทำงานกับชุดข้อมูลอย่างมีประสิทธิภาพ',
    '[
      {"title":"Array คืออะไร?","body":"Array คือตัวเก็บข้อมูลแบบเรียงลำดับ เช่น const nums = [1, 2, 3] เข้าถึงสมาชิกผ่าน index เริ่มจาก 0"},
      {"title":"เมธอดที่ใช้บ่อย","body":".push() เพิ่มท้าย, .pop() เอาตัวท้ายออก, .length คือจำนวนสมาชิก"},
      {"title":"map และ filter","body":"nums.map(n => n*2) ได้ [2,4,6] ส่วน nums.filter(n => n>1) ได้ [2,3] ทั้งคู่คืน array ใหม่"},
      {"title":"เคล็ดลับ","body":"map ใช้เมื่อต้องการแปลงค่าทั้งหมด ส่วน filter ใช้เมื่อต้องการเลือกบางตัว ทั้งคู่ไม่แก้ array เดิม"}
    ]',
    2
  )
) as a(title, description, slides, order_index);

-- Coding questions — quiz
with s as (select id from public.subjects where slug = 'coding'),
v1 as (select id from public.videos where title = 'เริ่มต้นกับ JavaScript: ตัวแปรและชนิดข้อมูล'),
v2 as (select id from public.videos where title = 'Loop และเงื่อนไข'),
a1 as (select id from public.articles where title = 'ฟังก์ชันใน JavaScript'),
a2 as (select id from public.articles where title = 'Array กับการจัดการข้อมูล')
insert into public.questions (subject_id, video_id, article_id, kind, difficulty, question, options, correct_index, explanation)
values
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'คำสั่งใดใช้ประกาศตัวแปรที่เปลี่ยนค่าได้ใน JavaScript?',
   '["const","let","final","static"]'::jsonb, 1,
   'let ใช้ประกาศตัวแปรที่เปลี่ยนค่าได้ ส่วน const ใช้สำหรับค่าคงที่ที่เปลี่ยนไม่ได้'),
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'typeof "hello" คืนค่าอะไร?',
   '["\"text\"","\"string\"","\"char\"","\"word\""]'::jsonb, 1,
   'ใน JavaScript ข้อความ (string) จะถูกระบุด้วย typeof ว่า "string"'),
  ((select id from s), (select id from v2), null, 'quiz', 2,
   'for (let i = 0; i < 3; i++) จะวนกี่รอบ?',
   '["2","3","4","∞"]'::jsonb, 1,
   'เริ่ม i = 0, 1, 2 รวม 3 ค่า เมื่อ i = 3 เงื่อนไข i < 3 เป็นเท็จจึงหยุด'),
  ((select id from s), null, (select id from a1), 'quiz', 1,
   'ฟังก์ชัน const sum = (a, b) => a + b; เป็นฟังก์ชันแบบใด?',
   '["Named function","Arrow function","Class method","Generator"]'::jsonb, 1,
   'การใช้ => เป็นลักษณะของ Arrow function ซึ่งเขียนสั้นกว่าและ this ทำงานต่างจากฟังก์ชันปกติ'),
  ((select id from s), null, (select id from a2), 'quiz', 1,
   '[1, 2, 3].map(n => n * 2) ได้ผลลัพธ์เป็นอะไร?',
   '["[1, 2, 3]","[2, 4, 6]","[1, 4, 9]","[3, 6, 9]"]'::jsonb, 1,
   'map แปลงสมาชิกแต่ละตัวด้วยฟังก์ชันที่ให้ไป คูณ 2 ทุกตัวจึงได้ [2, 4, 6]');

-- Coding test — harder
with s as (select id from public.subjects where slug = 'coding')
insert into public.questions (subject_id, kind, difficulty, question, options, correct_index, explanation)
select (select id from s), 'test', 3, q.question, q.options::jsonb, q.correct_index, q.explanation
from (values
  (
    'ผลของ console.log(typeof null) คือ?',
    '["\"null\"","\"object\"","\"undefined\"","\"number\""]',
    1,
    'นี่คือ quirk ของ JavaScript: typeof null คืน "object" แม้ null จะเป็น primitive ซึ่งเป็นบั๊กทางประวัติศาสตร์ที่ถูกเก็บไว้เพื่อ backward compatibility'
  ),
  (
    'โค้ด [1,2,3].reduce((a,b)=>a+b, 0) คืนค่าอะไร?',
    '["[1,2,3]","6","3","undefined"]',
    1,
    'reduce สะสมค่าโดยเริ่มจาก 0 แล้วบวกทุกสมาชิก: 0+1=1, 1+2=3, 3+3=6'
  ),
  (
    'ผลของ 0.1 + 0.2 === 0.3 ใน JavaScript คือ?',
    '["true","false","error","NaN"]',
    1,
    'เพราะเลขทศนิยมใช้ IEEE 754 จึงปัดเศษ: 0.1 + 0.2 = 0.30000000000000004 ไม่เท่ากับ 0.3 ผลจึงเป็น false'
  ),
  (
    'ข้อใดเป็นวิธีที่ถูกต้องในการคัดลอก array แบบตื้น (shallow copy)?',
    '["arr.copy()","Array.clone(arr)","[...arr]","arr = arr"]',
    2,
    'Spread operator [...arr] สร้าง array ใหม่ที่มีสมาชิกเดียวกัน ส่วน arr = arr แค่ชี้ไปที่ตัวเดียวกัน'
  )
) as q(question, options, correct_index, explanation);
