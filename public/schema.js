// Shared field definitions for content management and server-side validation.
const f=(key,label,type='text')=>({key,label,type});
const title=f('title','Title'), description=f('description','Description','textarea'), year=f('year','Year'), category=f('category','Category'), image=f('image','Image','image'), featured=f('featured','Featured','bool'), order=f('order','Display order','number'), tags=f('tags','Tags','list');
export const schema={
 profile:{label:'Profile',single:true,fields:[f('name','Full name'),f('firstName','Hero first line'),f('middleName','Hero second line'),f('lastName','Hero third line'),f('role','Professional title'),f('intro','Hero introduction','textarea'),f('bio','About me','textarea'),f('location','Location'),f('available','Available for work','bool'),f('availability','Availability text'),f('image','Hero portrait','image'),f('aboutImage','About portrait','image'),f('resume','Resume PDF','file')]},
 header:{label:'Header',single:true,fields:[f('brand','Brand name'),f('initials','Logo initials'),f('brandSubtitle','Brand subtitle'),{...f('brandNameSize','Navbar name font size (px)','number'),min:14,max:26,default:19},{...f('brandSubtitleSize','Navbar subtitle font size (px)','number'),min:10,max:16,default:11},f('tagline','Hero eyebrow'),f('showTheme','Show theme switch','bool')]},
 sections:{label:'Page sections',fields:[title,f('key','Section identifier','section'),order]},
 navigation:{label:'Navigation',fields:[title,f('href','Destination','link'),order]},
 projects:{label:'Projects',fields:[title,f('number','Project number'),f('shortTitle','Short title'),category,f('type','Project type'),year,f('status','Project status'),description,f('longDescription','Detailed description','textarea'),f('technologies','Technologies','list'),f('highlights','Highlights','list'),f('github','Repository URL','link'),f('live','Live demo URL','link'),image,f('gallery','Additional image URLs','list'),featured,order]},
 certifications:{label:'Certificates',fields:[title,f('issuer','Issuer'),f('date','Date'),year,description,f('skills','Skills','list'),f('certificateUrl','Certificate file or link','file'),f('credentialUrl','Credential URL','link'),image,featured,order]},
 achievements:{label:'Achievements',fields:[title,f('organization','Organization'),year,f('date','Date'),description,tags,f('credentialUrl','Evidence URL','link'),image,featured,order]},
 journey:{label:'Journey',fields:[title,f('type','Milestone type'),f('subtitle','Subtitle'),f('organization','Organization'),f('location','Location'),year,f('date','Date'),description,f('status','Milestone status'),tags,f('icon','Icon key'),f('certificate','Certificate file','file'),f('credentialUrl','Evidence URL','link'),featured,order]},
 skills:{label:'Skills',fields:[title,category,f('type','Skill type'),description,featured,order]},
 photography:{label:'Photography',fields:[title,f('number','Photo number'),f('type','Media type'),category,year,description,image,f('alt','Image description'),featured,order]},
 contact:{label:'Contact settings',single:true,fields:[f('headingAccent','Contact heading'),description,f('responseTime_value','Response time note'),f('formEnabled','Enable contact form','bool')]},
 socials:{label:'Social links',fields:[title,f('href','URL','link'),order]},
 activity:{label:'Coding activity',fields:[title,f('value','Metric or username'),description,f('href','Profile URL','link'),f('githubUsername','GitHub username (optional live stats)'),f('leetcodeUsername','LeetCode username'),order]},
 footer:{label:'Footer',single:true,fields:[f('brand','Footer brand'),f('initials','Footer initials'),f('subtitle','Footer subtitle'),f('text','Footer message'),f('copyright','Copyright name')]},
 settings:{label:'SEO & appearance',single:true,fields:[title,description,{...f('seoImage','Social share / SEO image','image'),default:'/seo-share.png'},f('defaultTheme','Default theme','theme'),f('performanceMode','Visual performance mode','performance'),f('indexable','Allow search engine indexing','bool')]}
};
export const sectionKeys=['about','skills','projects','journey','activity','photography','contact'];
export const listKeys=Object.keys(schema).filter(k=>!schema[k].single);

// Resolve the configured account, not the legacy display value. A profile link
// also supports CMS records saved before the dedicated username field existed.
export const cleanLeetCodeUsername = value => {
  const name = typeof value === "string" ? value.trim().replace(/^@/, "") : "";
  return /^[A-Za-z0-9_-]{1,100}$/.test(name) ? name : "";
};

export function leetCodeUsernameFromUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["leetcode.com", "www.leetcode.com"].includes(url.hostname)) return "";
    const match = url.pathname.match(/^\/u\/([A-Za-z0-9_-]+)\/?$/i);
    return cleanLeetCodeUsername(match?.[1]);
  } catch {
    return "";
  }
}

export function resolveLeetCodeUsername(row, fallback = "") {
  if (!row) return fallback;
  return cleanLeetCodeUsername(row.leetcodeUsername) ||
    leetCodeUsernameFromUrl(row.href) ||
    cleanLeetCodeUsername(row.githubUsername) ||
    cleanLeetCodeUsername(row.value) || fallback;
}
