insert into worship_role (name) values ('Leader');
insert into worship_role (name) values ('Vice Leader');
insert into worship_role (name) values ('Pianist');
insert into worship_role (name) values ('Guitarist');
insert into worship_role (name) values ('Drummer');
insert into worship_role (name) values ('Bassist');
insert into worship_role (name) values ('Vocalist');
insert into worship_role (name) values ('Choir Member');
insert into worship_role (name) values ('Keyboardist');
insert into worship_role (name) values ('Sound Engineer');
insert into worship_role (name) values ('Instructor');

insert into worship_member (name, role_id) values ('Jerry Wang', (select id from worship_role where name = 'Drummer'));
insert into worship_member (name, role_id) values ('巧奇', (select id from worship_role where name = 'Drummer'));
insert into worship_member (name, role_id) values ('Vicky Zhao', (select id from worship_role where name = 'Pianist'));
insert into worship_member (name, role_id) values ('Prisca Ling', (select id from worship_role where name = 'Leader'));
insert into worship_member (name, role_id) values ('Douglous', (select id from worship_role where name = 'Bassist'));
insert into worship_member (name, role_id) values ('Emma Li', (select id from worship_role where name = 'Pianist'));
insert into worship_member (name, role_id) values ('Joshua', (select id from worship_role where name = 'Pianist'));
insert into worship_member (name, role_id) values ('Rebecca', (select id from worship_role where name = 'Keyboardist'));
insert into worship_member (name, role_id) values ('Liping Li', (select id from worship_role where name = 'Drummer'));
insert into worship_member (name, role_id) values ('Zoey Meng', (select id from worship_role where name = 'Pianist'));
insert into worship_member (name, role_id) values ('Betty', (select id from worship_role where name = 'Drummer'));
insert into worship_member (name, role_id) values ('Minxing Chen', (select id from worship_role where name = 'Leader'));
insert into worship_member (name, role_id) values ('Peifan Yu', (select id from worship_role where name = 'Leader'));
insert into worship_member (name, role_id) values ('Youci Luo', (select id from worship_role where name = 'Leader'));

insert into worship_team (name) values ('馨樂');
insert into worship_team (name) values ('恩樂');

insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Jerry Wang'), (select id from worship_role where name = 'Drummer'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = '巧奇'), (select id from worship_role where name = 'Drummer'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Vicky Zhao'), (select id from worship_role where name = 'Pianist'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Prisca Ling'), (select id from worship_role where name = 'Leader'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Douglous'), (select id from worship_role where name = 'Bassist'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Emma Li'), (select id from worship_role where name = 'Pianist'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Joshua'), (select id from worship_role where name = 'Pianist'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '馨樂'), (select id from worship_member where name = 'Rebecca'), (select id from worship_role where name = 'Keyboardist'));

insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Liping Li'), (select id from worship_role where name = 'Drummer'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Zoey Meng'), (select id from worship_role where name = 'Pianist'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Betty'), (select id from worship_role where name = 'Drummer'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Minxing Chen'), (select id from worship_role where name = 'Leader'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Peifan Yu'), (select id from worship_role where name = 'Leader'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Youci Luo'), (select id from worship_role where name = 'Leader'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Jerry Wang'), (select id from worship_role where name = 'Drummer'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Prisca Ling'), (select id from worship_role where name = 'Leader'));
insert into worship_team_member (worship_team_id, member_id, role_id) values ((select id from worship_team where name = '恩樂'), (select id from worship_member where name = 'Joshua'), (select id from worship_role where name = 'Pianist'));

insert into song (name, pattern) values ('寶貴十架', 'ABABB');
insert into song (name, pattern) values ('奇異恩典', 'ABABB');
insert into song (name, pattern) values ('坐在宝座上圣洁羔羊', 'ABABB');
insert into song (name, pattern) values ('世界之光', 'ABABB');
insert into song (name, pattern) values ('我願為你去', 'ABABB');
insert into song (name, pattern) values ('活出愛', 'ABABB');
insert into song (name, pattern) values ('滿有能力', 'ABABB');
insert into song (name, pattern) values ('讓贊美飛揚', 'ABABB');
insert into song (name, pattern) values ('唯有基督', 'ABABB');