// Brush-sized silhouettes, using the same ink stroke as the main tool row.
const ridge=(y,c='#559997')=>'<path fill="'+c+'" d="M2 '+y+'q6 3 12-7h8q5 9 12 7l-4 5H6Z"/><path stroke="#ffcb67" d="M6 '+(y+2)+'h24"/><path d="M11 '+(y-8)+'h14"/>';
const floor='<path fill="#ecbf90" d="M4 28h28v4H4z"/>';
const beams='<path fill="#d87652" d="M7 14h4v14H7zm18 0h4v14h-4z"/>';
const arch=beams+floor+ridge(14);
const drum='<path fill="#dd9651" d="M15 14h6l2 8 2 2H11l2-2Z"/><path d="M17 26h2m-5-5h8"/>';
const sprig='<path fill="#72ac66" d="M17 26Q1 30 6 16q9-1 11 10 4-12 13-11 2 12-13 11Z"/><path fill="#f2a2bc" d="M17 1q6 0 5 5 7 0 5 6t-9 4q-6 5-9-1Q2 11 12 6q0-4 5-5Z"/><circle cx="17.5" cy="10" r="2.8" fill="#ffda77"/>';
const hall='<path fill="#c66346" d="M5 14h3v15H5zm10 0h3v15h-3zm12 0h3v15h-3z"/>'+floor+ridge(13,'#456882');
export const palaceIcons={
 clock:'<circle cx="18" cy="18" r="15" fill="#e9ab54"/><circle cx="18" cy="18" r="12" fill="#6dbdb0"/><circle cx="18" cy="18" r="7" fill="#fff2be"/><path d="M18 18l4-4m-4-4v8l-5 2m5-13v1m11 10h-2m-9 10v1M7 18h2"/>',
 mill:Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 18 18)" fill="'+(i%2?'#f4bf79':'#e97c62')+'" d="M18 18Q6 7 19 3l2 7Z"/>').join('')+'<circle cx="18" cy="18" r="4" fill="#81dbbc"/>',
 balcony:floor+'<path fill="#c65f4b" d="M6 12h24v16H6z"/><path stroke="#fcce7d" d="m7 18 6 6 5-6 5 6 6-6"/><path fill="#ffdb7d" d="M3 11h30v4H3z"/>',
 awning:ridge(20)+'<path d="m9 26 2 4m15-4-2 4"/>',
 gazebo:arch+'<path fill="#ffd365" d="m18 2 3 5h-6z"/>',
 terrace:floor+'<path fill="#efbf93" d="M3 13h30v4H3zm2 5h4v11H5zm11 0h4v11h-4zm11 0h4v11h-4z"/><path fill="#ec995c" d="m4 11 3-6 4 6m14 0 4-6 3 6"/>',
 arcade:hall,spire:'<path fill="#c96743" d="M11 9h14v20H11z"/><path d="M18 1v7"/>'+ridge(26)+ridge(18,'#e08e4a')+ridge(10),
 belfry:arch+drum,watch:arch+ridge(23,'#e5a04b'),
 garden:floor+sprig,pergola:beams+'<path fill="#89ae65" d="M2 10Q5 3 12 7q7-8 15 0 8-1 7 7H3Z"/><path fill="#c098e0" d="M6 14h8l-4 8zm8 0h8l-4 11zm8 0h8l-4 6z"/>',
 dock:arch+'<path fill="#80cace" d="M1 27q4-3 8 0t8 0 8 0 10 0v6H1Z"/>',
 chimney:'<path fill="#f4cda6" d="M12 31V16h12v15Z"/>'+ridge(15)+'<path stroke="#fef0c1" d="M20 5q-4-3 1-4"/>',
 attic:arch+'<rect x="13" y="18" width="10" height="9" fill="#ffe394"/><path d="M18 18v9"/>',
 timberHall:hall,skyHall:hall+'<path fill="#fff0cf" d="M4 30q0-7 7-6 5-12 12-2 6-3 8 1l1 7Z"/>'
};
