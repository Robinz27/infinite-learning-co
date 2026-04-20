-- =============================================================
-- Seed: add 3 more subjects (physics / english / biology)
-- Idempotent: upserts subjects and clears only their content
-- before re-inserting. Existing math & coding data is untouched.
-- =============================================================

-- Upsert the new subjects
insert into public.subjects (slug, name, description, icon, accent, order_index)
values
  ('physics', 'ฟิสิกส์', 'กฎของธรรมชาติ แรง การเคลื่อนที่ และพลังงาน', 'atom', 'amber', 3),
  ('english', 'ภาษาอังกฤษ', 'ไวยากรณ์และคำศัพท์พื้นฐานในชีวิตประจำวัน', 'languages', 'rose', 4),
  ('biology', 'ชีววิทยา', 'เซลล์ สิ่งมีชีวิต และระบบในร่างกาย', 'leaf', 'teal', 5)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  accent = excluded.accent,
  order_index = excluded.order_index;

-- Clean only the content belonging to these three subjects, so this
-- script can be re-run without duplicating rows.
delete from public.questions
  where subject_id in (select id from public.subjects where slug in ('physics', 'english', 'biology'));
delete from public.videos
  where subject_id in (select id from public.subjects where slug in ('physics', 'english', 'biology'));
delete from public.articles
  where subject_id in (select id from public.subjects where slug in ('physics', 'english', 'biology'));

-- ============================================================
-- PHYSICS
-- ============================================================
with s as (select id from public.subjects where slug = 'physics')
insert into public.videos (subject_id, title, description, video_url, duration, order_index)
select s.id, v.title, v.description, v.video_url, v.duration, v.order_index
from s,
(values
  ('กฎการเคลื่อนที่ของนิวตัน', 'เข้าใจกฎทั้งสามข้อของนิวตันแบบเห็นภาพ', 'https://www.youtube.com/embed/kKKM8Y-u7ds', '9:18', 1),
  ('พลังงานจลน์และพลังงานศักย์', 'เรียนรู้พลังงานรูปแบบต่าง ๆ และการเปลี่ยนรูปพลังงาน', 'https://www.youtube.com/embed/w4QFJb9a8vo', '11:02', 2)
) as v(title, description, video_url, duration, order_index);

with s as (select id from public.subjects where slug = 'physics')
insert into public.articles (subject_id, title, description, slides, order_index)
select s.id, a.title, a.description, a.slides::jsonb, a.order_index
from s,
(values
  (
    'ความเร็วและความเร่ง',
    'ต่างกันอย่างไร และคำนวณได้อย่างไร',
    '[
      {"title":"ความเร็ว (Velocity)","body":"ความเร็วคืออัตราการเปลี่ยนตำแหน่งต่อเวลา มีทั้งขนาดและทิศทาง หน่วยเป็นเมตรต่อวินาที (m/s)"},
      {"title":"ความเร่ง (Acceleration)","body":"ความเร่งคืออัตราการเปลี่ยนความเร็วต่อเวลา หน่วยเป็นเมตรต่อวินาทียกกำลังสอง (m/s²) เครื่องหมายบอกทิศ"},
      {"title":"สูตรสำคัญ","body":"a = (v − u) / t เมื่อ u คือความเร็วต้น v คือความเร็วปลาย และ t คือเวลาที่ใช้"},
      {"title":"ตัวอย่างใกล้ตัว","body":"รถยนต์จาก 0 ถึง 100 กม./ชม. ใน 10 วินาที มีความเร่งเฉลี่ยประมาณ 2.78 m/s² เร็วขึ้นเรื่อย ๆ ในทิศที่กำลังไป"}
    ]',
    1
  ),
  (
    'แรงโน้มถ่วง',
    'ทำไมของถึงตกลงพื้น',
    '[
      {"title":"แรงโน้มถ่วงคืออะไร?","body":"แรงโน้มถ่วงเป็นแรงดึงดูดระหว่างมวลสองก้อน ยิ่งมวลมาก แรงยิ่งมาก ยิ่งไกลกัน แรงยิ่งน้อย"},
      {"title":"ค่า g บนโลก","body":"ที่ผิวโลก ความเร่งเนื่องจากแรงโน้มถ่วง g มีค่าประมาณ 9.8 m/s² ทำให้ของที่ตกจากที่สูงมีความเร็วเพิ่มขึ้นทุกวินาที"},
      {"title":"น้ำหนัก ≠ มวล","body":"มวล (kg) บอกปริมาณสาร ส่วนน้ำหนัก (N) คือแรงโน้มถ่วงที่กระทำต่อมวล: W = m × g"},
      {"title":"บนดวงจันทร์","body":"g บนดวงจันทร์ประมาณ 1.6 m/s² ของคน 60 kg บนโลกหนัก ~588 N บนดวงจันทร์หนักเพียง ~96 N"}
    ]',
    2
  )
) as a(title, description, slides, order_index);

-- Physics quiz
with s as (select id from public.subjects where slug = 'physics'),
v1 as (select id from public.videos where title = 'กฎการเคลื่อนที่ของนิวตัน'),
v2 as (select id from public.videos where title = 'พลังงานจลน์และพลังงานศักย์'),
a1 as (select id from public.articles where title = 'ความเร็วและความเร่ง'),
a2 as (select id from public.articles where title = 'แรงโน้มถ่วง')
insert into public.questions (subject_id, video_id, article_id, kind, difficulty, question, options, correct_index, explanation)
values
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'กฎข้อแรกของนิวตันกล่าวว่าอย่างไร?',
   '["วัตถุทุกชิ้นจะหยุดเสมอ","วัตถุคงสภาพเดิมถ้าไม่มีแรงภายนอก","วัตถุตกเสมอด้วยอัตราเดียวกัน","แรงเท่ากับมวลคูณความเร่ง"]'::jsonb, 1,
   'กฎข้อแรก (กฎแห่งความเฉื่อย) กล่าวว่า วัตถุจะหยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่ต่อไปถ้าไม่มีแรงลัพธ์มากระทำ'),
  ((select id from s), (select id from v1), null, 'quiz', 2,
   'ถ้ามวล 5 kg ถูกแรง 20 N กระทำ ความเร่งเท่าไหร่?',
   '["2 m/s²","4 m/s²","5 m/s²","25 m/s²"]'::jsonb, 1,
   'จาก F = ma จะได้ a = F/m = 20/5 = 4 m/s²'),
  ((select id from s), (select id from v2), null, 'quiz', 2,
   'พลังงานจลน์ของวัตถุมวล 2 kg ที่เคลื่อนด้วยความเร็ว 3 m/s เท่าไหร่?',
   '["3 J","6 J","9 J","12 J"]'::jsonb, 2,
   'KE = ½mv² = ½ × 2 × 3² = ½ × 2 × 9 = 9 จูล'),
  ((select id from s), null, (select id from a1), 'quiz', 1,
   'หน่วยของความเร่งคือ?',
   '["m/s","m/s²","N","kg·m"]'::jsonb, 1,
   'ความเร่งคือการเปลี่ยนความเร็ว (m/s) ต่อเวลา (s) จึงมีหน่วยเป็น m/s²'),
  ((select id from s), null, (select id from a2), 'quiz', 1,
   'น้ำหนักของคนมวล 50 kg บนโลก (g = 9.8) โดยประมาณ?',
   '["5 N","50 N","490 N","980 N"]'::jsonb, 2,
   'W = m × g = 50 × 9.8 = 490 นิวตัน');

-- Physics test
with s as (select id from public.subjects where slug = 'physics')
insert into public.questions (subject_id, kind, difficulty, question, options, correct_index, explanation)
select (select id from s), 'test', 3, q.question, q.options::jsonb, q.correct_index, q.explanation
from (values
  (
    'รถมวล 1000 kg ต้องการความเร่ง 2 m/s² ต้องใช้แรงกี่นิวตัน?',
    '["500 N","1000 N","2000 N","5000 N"]',
    2,
    'F = ma = 1000 × 2 = 2000 N ตามกฎข้อที่สองของนิวตัน'
  ),
  (
    'ปล่อยของจากที่สูง 20 m จะตกถึงพื้นภายในเวลาประมาณกี่วินาที (g = 10)?',
    '["1 s","2 s","4 s","5 s"]',
    1,
    'จาก h = ½gt² จะได้ 20 = ½ × 10 × t² ดังนั้น t² = 4 และ t = 2 วินาที'
  ),
  (
    'รถที่เคลื่อนด้วยความเร็ว 20 m/s จะมีพลังงานจลน์กี่เท่าเมื่อเทียบกับรถคันเดิมที่เคลื่อน 10 m/s?',
    '["1 เท่า","2 เท่า","3 เท่า","4 เท่า"]',
    3,
    'KE แปรผันตาม v² ความเร็วเพิ่มเป็น 2 เท่า พลังงานจลน์จึงเป็น 2² = 4 เท่า'
  ),
  (
    'ข้อใดเป็นตัวอย่างของแรงปฏิกิริยาตามกฎข้อที่สามของนิวตัน?',
    '["รถยิ่งหนักยิ่งตกเร็ว","วัตถุหยุดนิ่งตลอด","เมื่อกระโดดลงพื้น พื้นดันเท้าขึ้น","ดวงจันทร์โคจรรอบโลก"]',
    2,
    'กฎข้อที่สาม: ทุกแรงกระทำมีแรงปฏิกิริยาขนาดเท่ากันและทิศตรงข้าม เท้าดันพื้นลง พื้นดันเท้าขึ้น'
  )
) as q(question, options, correct_index, explanation);

-- ============================================================
-- ENGLISH
-- ============================================================
with s as (select id from public.subjects where slug = 'english')
insert into public.videos (subject_id, title, description, video_url, duration, order_index)
select s.id, v.title, v.description, v.video_url, v.duration, v.order_index
from s,
(values
  ('Tenses พื้นฐานใน 10 นาที', 'แยกแยะ Present Simple, Continuous และ Past Tense', 'https://www.youtube.com/embed/rcaMD2utPVA', '10:30', 1),
  ('Articles: a / an / the', 'เลือกใช้ articles ให้ถูกในบริบทต่าง ๆ', 'https://www.youtube.com/embed/6i4sQpXHpoo', '7:45', 2)
) as v(title, description, video_url, duration, order_index);

with s as (select id from public.subjects where slug = 'english')
insert into public.articles (subject_id, title, description, slides, order_index)
select s.id, a.title, a.description, a.slides::jsonb, a.order_index
from s,
(values
  (
    'Present Simple vs Present Continuous',
    'แยกสองเทนส์ที่คนสับสนบ่อยที่สุด',
    '[
      {"title":"Present Simple","body":"ใช้กับสิ่งที่เป็นความจริง หรือทำเป็นกิจวัตร รูปคือ V1 (ประธานเอกพจน์เติม s/es): I go to school every day. She plays tennis on Sundays."},
      {"title":"Present Continuous","body":"ใช้กับเหตุการณ์ที่กำลังเกิดตอนนี้ หรือช่วงนี้ รูปคือ is/am/are + Ving: I am reading a book right now. They are studying this week."},
      {"title":"สัญญาณคำ (Signal words)","body":"Present Simple: always, usually, every day / Present Continuous: now, right now, at the moment, currently"},
      {"title":"เทียบกัน","body":"He works at a bank (เขาทำงานธนาคารเป็นอาชีพประจำ) ต่างจาก He is working at a bank (ตอนนี้กำลังทำงานที่ธนาคารอยู่ชั่วคราว)"}
    ]',
    1
  ),
  (
    'Past Tense ใช้อย่างไร',
    'พูดถึงสิ่งที่เกิดในอดีตให้ถูก',
    '[
      {"title":"Past Simple","body":"ใช้กับเหตุการณ์ที่จบแล้วในอดีต รูปคือ V2: I visited Chiang Mai last year. She wrote a letter yesterday."},
      {"title":"Irregular Verbs","body":"บางคำไม่เติม -ed ต้องจำรูป V2 เช่น go → went, eat → ate, see → saw, take → took"},
      {"title":"Past Continuous","body":"ใช้กับสิ่งที่กำลังดำเนินอยู่ในอดีต รูปคือ was/were + Ving: I was cooking when she called."},
      {"title":"เทคนิคการใช้","body":"มองภาพเวลา: Past Simple คือจุดเดียว, Past Continuous คือเส้นที่ยาว ตัวอย่าง: While I was walking (ยาว), a dog barked (จุด)"}
    ]',
    2
  )
) as a(title, description, slides, order_index);

-- English quiz
with s as (select id from public.subjects where slug = 'english'),
v1 as (select id from public.videos where title = 'Tenses พื้นฐานใน 10 นาที'),
v2 as (select id from public.videos where title = 'Articles: a / an / the'),
a1 as (select id from public.articles where title = 'Present Simple vs Present Continuous'),
a2 as (select id from public.articles where title = 'Past Tense ใช้อย่างไร')
insert into public.questions (subject_id, video_id, article_id, kind, difficulty, question, options, correct_index, explanation)
values
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'ประโยคใดถูกต้องในรูป Present Simple?',
   '["She go to school.","She goes to school.","She going to school.","She is go to school."]'::jsonb, 1,
   'ใน Present Simple ประธานเอกพจน์บุรุษที่สาม (He/She/It) ต้องเติม s หรือ es ที่กริยา จึงเป็น goes'),
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'เลือกประโยคที่เป็น Past Simple ที่ถูกต้อง',
   '["I see him yesterday.","I saw him yesterday.","I seen him yesterday.","I am see him yesterday."]'::jsonb, 1,
   'กริยา see เป็น irregular verb รูป V2 คือ saw ใช้กับ yesterday ซึ่งเป็นเวลาในอดีต'),
  ((select id from s), (select id from v2), null, 'quiz', 1,
   '____ apple a day keeps the doctor away.',
   '["A","An","The","(ไม่ต้องเติม)"]'::jsonb, 1,
   '"apple" เริ่มต้นด้วยเสียงสระ (vowel sound) จึงใช้ an ไม่ใช่ a'),
  ((select id from s), null, (select id from a1), 'quiz', 2,
   'Listen! She ____ the piano beautifully.',
   '["plays","is playing","played","play"]'::jsonb, 1,
   'คำว่า Listen! บอกว่าเสียงกำลังเกิดตอนนี้ ใช้ Present Continuous: is playing'),
  ((select id from s), null, (select id from a2), 'quiz', 2,
   'While I ____ TV, the phone rang.',
   '["watch","watched","was watching","am watching"]'::jsonb, 2,
   'ใช้ Past Continuous (was watching) สำหรับเหตุการณ์ยาวที่กำลังดำเนิน เมื่อเกิดเหตุการณ์สั้น (rang) แทรกเข้ามา');

-- English test
with s as (select id from public.subjects where slug = 'english')
insert into public.questions (subject_id, kind, difficulty, question, options, correct_index, explanation)
select (select id from s), 'test', 3, q.question, q.options::jsonb, q.correct_index, q.explanation
from (values
  (
    'เลือกรูปที่ถูก: By the time I arrived, they ____ dinner.',
    '["finished","had finished","were finishing","have finished"]',
    1,
    'ใช้ Past Perfect (had finished) เพราะการทานเสร็จก่อนเหตุการณ์อดีตอีกเหตุการณ์ (arrived)'
  ),
  (
    'If I ____ you, I would apologize first.',
    '["am","was","were","will be"]',
    2,
    'Second conditional ใช้สมมติเหตุการณ์ที่ไม่จริง รูปคือ If + were (ใช้ were กับทุกประธาน), would + V1'
  ),
  (
    'Neither of the answers ____ correct.',
    '["are","is","were","have been"]',
    1,
    'Neither of + plural noun ถือเป็นเอกพจน์ในไวยากรณ์ทางการ กริยาจึงใช้ is ไม่ใช่ are'
  ),
  (
    'The book ____ I read last week was fantastic.',
    '["who","whom","which","whose"]',
    2,
    'ใช้ which กับสิ่งของ (book) ส่วน who/whom ใช้กับคน และ whose แสดงความเป็นเจ้าของ'
  )
) as q(question, options, correct_index, explanation);

-- ============================================================
-- BIOLOGY
-- ============================================================
with s as (select id from public.subjects where slug = 'biology')
insert into public.videos (subject_id, title, description, video_url, duration, order_index)
select s.id, v.title, v.description, v.video_url, v.duration, v.order_index
from s,
(values
  ('เซลล์: หน่วยพื้นฐานของสิ่งมีชีวิต', 'ทัวร์ภายในเซลล์และหน้าที่ของแต่ละออร์แกเนลล์', 'https://www.youtube.com/embed/URUJD5NEXC8', '8:56', 1),
  ('ระบบย่อยอาหารของมนุษย์', 'อาหารเดินทางในร่างกายอย่างไร', 'https://www.youtube.com/embed/Og5xAdC8EUI', '10:10', 2)
) as v(title, description, video_url, duration, order_index);

with s as (select id from public.subjects where slug = 'biology')
insert into public.articles (subject_id, title, description, slides, order_index)
select s.id, a.title, a.description, a.slides::jsonb, a.order_index
from s,
(values
  (
    'DNA และพันธุกรรม',
    'สารพันธุกรรมที่ถ่ายทอดจากรุ่นสู่รุ่น',
    '[
      {"title":"DNA คืออะไร?","body":"DNA (Deoxyribonucleic Acid) คือสารพันธุกรรมที่เก็บคำสั่งสร้างสิ่งมีชีวิต มีลักษณะเป็นเกลียวคู่ (double helix)"},
      {"title":"ส่วนประกอบของ DNA","body":"ประกอบด้วยหน่วยย่อยที่เรียกว่านิวคลีโอไทด์ (nucleotide) มี 4 แบบ ได้แก่ A, T, G, C โดย A จับกับ T และ G จับกับ C"},
      {"title":"ยีนและโครโมโซม","body":"ยีน (gene) คือท่อน DNA ที่ถอดรหัสเป็นโปรตีน ส่วนโครโมโซม (chromosome) คือการขมวด DNA อย่างแน่น มนุษย์มี 23 คู่"},
      {"title":"การถ่ายทอดลักษณะ","body":"ลูกได้รับ DNA ครึ่งหนึ่งจากพ่อและอีกครึ่งจากแม่ ทำให้ได้ลักษณะผสมระหว่างทั้งสองฝ่าย"}
    ]',
    1
  ),
  (
    'การสังเคราะห์แสงของพืช',
    'พืชทำอาหารเองอย่างไร',
    '[
      {"title":"สังเคราะห์แสงคืออะไร?","body":"กระบวนการที่พืชเปลี่ยนน้ำและคาร์บอนไดออกไซด์เป็นกลูโคสและออกซิเจน โดยใช้พลังงานแสงอาทิตย์"},
      {"title":"สมการรวม","body":"6CO₂ + 6H₂O + พลังงานแสง → C₆H₁₂O₆ + 6O₂ ใบสีเขียวคือโรงงานสังเคราะห์แสง"},
      {"title":"คลอโรฟิลล์","body":"สารสีเขียวในคลอโรพลาสต์ ดูดกลืนแสงโดยเฉพาะช่วงแดงและน้ำเงิน สะท้อนแสงสีเขียวจึงเห็นใบเป็นสีเขียว"},
      {"title":"ทำไมจึงสำคัญ?","body":"สังเคราะห์แสงเป็นต้นทางของห่วงโซ่อาหารและผลิตออกซิเจนที่สัตว์ทุกตัวใช้หายใจ"}
    ]',
    2
  )
) as a(title, description, slides, order_index);

-- Biology quiz
with s as (select id from public.subjects where slug = 'biology'),
v1 as (select id from public.videos where title = 'เซลล์: หน่วยพื้นฐานของสิ่งมีชีวิต'),
v2 as (select id from public.videos where title = 'ระบบย่อยอาหารของมนุษย์'),
a1 as (select id from public.articles where title = 'DNA และพันธุกรรม'),
a2 as (select id from public.articles where title = 'การสังเคราะห์แสงของพืช')
insert into public.questions (subject_id, video_id, article_id, kind, difficulty, question, options, correct_index, explanation)
values
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'ออร์แกเนลล์ใดเป็นแหล่งสร้างพลังงานของเซลล์?',
   '["ไรโบโซม","ไมโทคอนเดรีย","นิวเคลียส","กอลจิบอดี"]'::jsonb, 1,
   'ไมโทคอนเดรีย (mitochondria) เป็นแหล่งสร้าง ATP ซึ่งเป็นพลังงานหลักของเซลล์ จึงถูกเรียกว่า "โรงไฟฟ้าของเซลล์"'),
  ((select id from s), (select id from v1), null, 'quiz', 1,
   'ส่วนใดควบคุมการทำงานทั้งหมดของเซลล์?',
   '["เยื่อหุ้มเซลล์","ไซโทพลาซึม","นิวเคลียส","ผนังเซลล์"]'::jsonb, 2,
   'นิวเคลียสเก็บ DNA และควบคุมกิจกรรมของเซลล์ทั้งหมด ถือเป็นศูนย์กลางสั่งการ'),
  ((select id from s), (select id from v2), null, 'quiz', 2,
   'อวัยวะใดเป็นจุดดูดซึมสารอาหารหลักของร่างกาย?',
   '["กระเพาะอาหาร","ลำไส้เล็ก","ลำไส้ใหญ่","ตับ"]'::jsonb, 1,
   'ลำไส้เล็กมีพื้นผิวขนาดใหญ่ด้วยวิลลัส (villi) ที่ช่วยดูดซึมสารอาหารเข้าสู่กระแสเลือด'),
  ((select id from s), null, (select id from a1), 'quiz', 1,
   'ใน DNA เบส A จะจับคู่กับเบสใด?',
   '["G","C","T","U"]'::jsonb, 2,
   'A (Adenine) จะจับคู่กับ T (Thymine) ด้วยพันธะไฮโดรเจน 2 คู่ ส่วน G จับกับ C ด้วย 3 คู่'),
  ((select id from s), null, (select id from a2), 'quiz', 1,
   'ผลผลิตหลักของการสังเคราะห์แสงคือ?',
   '["คาร์บอนไดออกไซด์และน้ำ","กลูโคสและออกซิเจน","ไนโตรเจนและแอมโมเนีย","กรดอะมิโน"]'::jsonb, 1,
   'สมการรวมคือ 6CO₂ + 6H₂O → C₆H₁₂O₆ (กลูโคส) + 6O₂ พืชใช้กลูโคสเป็นอาหารและปล่อยออกซิเจน');

-- Biology test
with s as (select id from public.subjects where slug = 'biology')
insert into public.questions (subject_id, kind, difficulty, question, options, correct_index, explanation)
select (select id from s), 'test', 3, q.question, q.options::jsonb, q.correct_index, q.explanation
from (values
  (
    'มนุษย์มีโครโมโซมทั้งหมดกี่แท่งในเซลล์ร่างกาย?',
    '["23","44","46","48"]',
    2,
    'เซลล์ร่างกายมนุษย์เป็นดิพลอยด์ (2n) มีโครโมโซม 23 คู่ = 46 แท่ง ส่วนเซลล์สืบพันธุ์มี 23 แท่ง (n)'
  ),
  (
    'ข้อใดเป็นความแตกต่างระหว่างเซลล์พืชและเซลล์สัตว์?',
    '["เซลล์สัตว์มีผนังเซลล์","เซลล์พืชมีคลอโรพลาสต์และผนังเซลล์","เซลล์พืชไม่มีนิวเคลียส","เซลล์สัตว์มีคลอโรฟิลล์"]',
    1,
    'เซลล์พืชมีคลอโรพลาสต์สำหรับสังเคราะห์แสงและผนังเซลล์ (เซลลูโลส) ที่เซลล์สัตว์ไม่มี'
  ),
  (
    'เอนไซม์ชนิดใดย่อยโปรตีนในกระเพาะอาหาร?',
    '["อะไมเลส","ลิเพส","เพปซิน","แลกเทส"]',
    2,
    'เพปซิน (pepsin) ในกระเพาะอาหารย่อยโปรตีนเป็นเพปไทด์ อะไมเลสย่อยแป้ง ลิเพสย่อยไขมัน'
  ),
  (
    'การสังเคราะห์แสงของพืชเกิดขึ้นในส่วนใดของเซลล์เป็นหลัก?',
    '["ไมโทคอนเดรีย","คลอโรพลาสต์","นิวเคลียส","เวคิวโอล"]',
    1,
    'คลอโรพลาสต์มีคลอโรฟิลล์และเป็นสถานที่เกิดปฏิกิริยาแสงและวัฏจักรคัลวิน จึงเป็นแหล่งสังเคราะห์แสง'
  )
) as q(question, options, correct_index, explanation);
