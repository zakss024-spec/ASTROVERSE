"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { motion, AnimatePresence } from "motion/react";
import { Activity, ArrowDownRight, ArrowRight, BookOpen, ChevronDown, CircleHelp, Compass, ExternalLink, FileText, Globe2, Menu, Orbit, Rocket, Search, Send, ShieldCheck, Star, Telescope, X, CheckCircle2, Clock3 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const SpaceScene = dynamic(() => import("../components/SpaceScene"), { ssr: false, loading: () => <div className="scene-loading">MEMUAT SIMULASI TATA SURYA…</div> });
type Section = "home" | "learn" | "explore" | "history" | "archive" | "report" | "rating" | "developer";
const navItems: {id:Section;label:string;icon:any}[] = [
  {id:"home",label:"Beranda",icon:Compass},{id:"learn",label:"Belajar",icon:BookOpen},{id:"explore",label:"Tata Surya 3D",icon:Orbit},
  {id:"history",label:"Sejarah Antariksa",icon:Clock3},{id:"archive",label:"Arsip Dokumen",icon:FileText}
];
const planets = [
 {name:"Merkurius",type:"Planet batuan",distance:"57,9 juta km",year:"88 hari",day:"58,6 hari",desc:"Dunia terkecil dan terdekat dari Matahari. Permukaannya dipenuhi kawah tumbukan dan mengalami perubahan suhu yang ekstrem.",fact:"Merkurius tidak memiliki atmosfer tebal; eksosfernya sangat renggang.",color:"#aaa9a5"},
 {name:"Venus",type:"Planet batuan",distance:"108,2 juta km",year:"225 hari",day:"243 hari",desc:"Planet dengan atmosfer karbon dioksida yang sangat tebal. Efek rumah kaca membuat permukaannya menjadi yang terpanas di antara planet.",fact:"Rotasi Venus sangat lambat dan berlawanan arah dengan kebanyakan planet.",color:"#e8b66f"},
 {name:"Bumi",type:"Planet batuan",distance:"149,6 juta km",year:"365,25 hari",day:"23 jam 56 menit",desc:"Rumah kita. Lautan, atmosfer, medan magnet, dan kehidupan menjadikan Bumi dunia yang istimewa.",fact:"Sekitar 71% permukaan Bumi tertutup air.",color:"#46a8df"},
 {name:"Mars",type:"Planet batuan",distance:"227,9 juta km",year:"687 hari",day:"24 jam 37 menit",desc:"Planet merah dengan gunung berapi raksasa, lembah panjang, dan bukti geologi bahwa air pernah mengalir di permukaannya.",fact:"Olympus Mons adalah gunung berapi terbesar yang diketahui di Tata Surya.",color:"#d97855"},
 {name:"Jupiter",type:"Raksasa gas",distance:"778,6 juta km",year:"11,86 tahun",day:"9 jam 56 menit",desc:"Planet terbesar di Tata Surya, memiliki pita awan berwarna dan badai raksasa yang terus dipelajari wahana Juno.",fact:"Bintik Merah Besar adalah badai raksasa yang telah diamati selama berabad-abad.",color:"#d9ad83"},
 {name:"Saturnus",type:"Raksasa gas",distance:"1,43 miliar km",year:"29,4 tahun",day:"10 jam 33 menit",desc:"Raksasa gas yang dikelilingi sistem cincin luas, tersusun terutama dari partikel es dan batuan.",fact:"Cincin Saturnus sangat lebar tetapi relatif tipis dibanding diameternya.",color:"#d7c18e"},
 {name:"Uranus",type:"Raksasa es",distance:"2,87 miliar km",year:"84 tahun",day:"17 jam 14 menit",desc:"Raksasa es biru kehijauan dengan sumbu rotasi yang sangat miring, membuatnya seolah berguling mengelilingi Matahari.",fact:"Kemiringan sumbu Uranus sekitar 98 derajat.",color:"#82cbd2"},
 {name:"Neptunus",type:"Raksasa es",distance:"4,50 miliar km",year:"165 tahun",day:"16 jam 6 menit",desc:"Dunia biru yang jauh dengan atmosfer dinamis dan angin yang sangat kencang.",fact:"Neptunus ditemukan pada 1846 setelah posisinya diprediksi secara matematis.",color:"#557be2"}
];
const lessons = [
 {tag:"ASTRONOMI DASAR",title:"Alamat kosmik Bumi",desc:"Dari Bumi, Tata Surya, Bima Sakti, hingga struktur alam semesta.",time:"12 menit",level:"Pemula",body:"Bumi berada di Tata Surya, sebuah sistem yang terikat gravitasi Matahari. Tata Surya berada di salah satu lengan spiral Galaksi Bima Sakti. Bima Sakti sendiri hanyalah satu dari sangat banyak galaksi yang dapat diamati."},
 {tag:"TATA SURYA",title:"Delapan dunia mengelilingi Matahari",desc:"Kenali planet batuan, raksasa gas, dan raksasa es.",time:"18 menit",level:"Pemula",body:"Delapan planet dibagi menjadi empat planet bagian dalam yang berbatu dan empat planet luar yang terdiri dari raksasa gas serta raksasa es. Setiap planet memiliki sejarah pembentukan, atmosfer, dan lingkungan yang berbeda."},
 {tag:"ASTROFISIKA",title:"Siklus hidup bintang",desc:"Bagaimana awan gas menjadi bintang dan bagaimana bintang berevolusi.",time:"22 menit",level:"Menengah",body:"Bintang terbentuk dari awan gas dan debu yang runtuh oleh gravitasi. Tekanan dan suhu inti meningkat hingga fusi nuklir berlangsung. Nasib akhirnya bergantung terutama pada massa awal bintang."},
 {tag:"KOSMOLOGI",title:"Bukti alam semesta mengembang",desc:"Galaksi, pergeseran merah, dan radiasi latar gelombang mikro kosmik.",time:"25 menit",level:"Menengah",body:"Pengamatan pergeseran merah galaksi dan radiasi latar gelombang mikro kosmik mendukung model alam semesta yang berevolusi dari keadaan awal yang lebih panas dan rapat. Big Bang bukan ledakan di satu titik ruang, melainkan pengembangan ruang itu sendiri."}
];
const events = [
 {year:"1957",name:"Sputnik 1",tag:"SATELIT PERTAMA",desc:"Uni Soviet meluncurkan Sputnik 1, satelit buatan pertama yang mengorbit Bumi. Peristiwa ini membuka era antariksa dan mengubah arah sains serta teknologi.",source:"https://www.nasa.gov/history/sputnik/" },
 {year:"1961",name:"Yuri Gagarin ke orbit",tag:"PENERBANGAN MANUSIA",desc:"Vostok 1 membawa Yuri Gagarin menjadi manusia pertama yang melakukan perjalanan ke luar angkasa dan mengorbit Bumi.",source:"https://www.nasa.gov/history/" },
 {year:"1969",name:"Apollo 11 mendarat di Bulan",tag:"PENDARATAN BULAN",desc:"Neil Armstrong dan Buzz Aldrin berjalan di permukaan Bulan sementara Michael Collins tetap mengorbit. Misi ini menjadi tonggak eksplorasi manusia.",source:"https://www.nasa.gov/mission/apollo-11/" },
 {year:"1977",name:"Voyager 1 dan 2",tag:"PENJELAJAHAN PLANET",desc:"Dua wahana Voyager memulai perjalanan untuk mempelajari planet-planet luar dan kemudian melanjutkan perjalanan ke ruang antarbintang.",source:"https://science.nasa.gov/mission/voyager/" },
 {year:"1990",name:"Teleskop Hubble",tag:"OBSERVATORIUM ANTARIKSA",desc:"Hubble mulai mengamati alam semesta dari orbit Bumi, menghasilkan pengamatan penting tentang bintang, galaksi, dan evolusi kosmos.",source:"https://science.nasa.gov/mission/hubble/" },
 {year:"2021",name:"James Webb Space Telescope",tag:"TELESKOP GENERASI BARU",desc:"JWST diluncurkan untuk mengamati alam semesta terutama dalam cahaya inframerah, meneliti galaksi awal, pembentukan bintang, dan atmosfer eksoplanet.",source:"https://science.nasa.gov/mission/webb/" }
];
const archives = [
 {title:"Transkrip misi Mercury, Gemini, dan Apollo",type:"Koleksi transkrip primer",desc:"Kumpulan transkrip komunikasi dan rekaman penerbangan berawak dari program awal antariksa Amerika.",url:"https://www.nasa.gov/history/mission-transcripts-mercury-gemini-and-apollo/"},
 {title:"Apollo Lunar Surface Journal & Flight Journal",type:"Jurnal sejarah misi",desc:"Catatan terperinci aktivitas astronaut di Bulan dan rangkaian penerbangan Apollo, disertai foto serta dokumen pendukung.",url:"https://www.nasa.gov/history/alsj-and-afj/"},
 {title:"NASA History Publications",type:"Buku dan laporan sejarah",desc:"Katalog publikasi resmi NASA, termasuk kronologi Project Mercury, Gemini, dan sejarah program Apollo.",url:"https://www.nasa.gov/history/history-publications-and-resources/nasa-history-series/"},
 {title:"NASA Archives Research Guide",type:"Panduan arsip resmi",desc:"Panduan untuk menelusuri koleksi arsip, dokumen kelembagaan, dan sumber sejarah NASA.",url:"https://www.nasa.gov/archives/research/"},
 {title:"JPL Planetary Maps",type:"Peta permukaan planet",desc:"Peta planet yang dibuat JPL/Caltech dari citra multispektral misi antariksa; sejumlah peta disesuaikan untuk visualisasi.",url:"https://space.jpl.nasa.gov/tmaps/"},
 {title:"Peta tekstur planet — Solar System Scope",type:"Sumber tekstur visual · CC BY 4.0",desc:"Peta tekstur planet yang dikembangkan Solar System Scope (INOVE) berdasarkan data astronomi dan misi antariksa. Gunakan atribusi sesuai lisensi CC BY 4.0.",url:"https://www.solarsystemscope.com/textures/"}
];
export default function Home() {
 const [active,setActive]=useState<Section>("home");
 const [selected,setSelected]=useState(2);
 const [loading,setLoading]=useState(true);
 const [mobile,setMobile]=useState(false);
 const [search,setSearch]=useState("");
 const [lesson,setLesson]=useState<number|null>(null);
 const [report,setReport]=useState({category:"Bug",title:"",description:"",contact:""});
 const [reportState,setReportState]=useState("");
 const [stars,setStars]=useState(0);
 const [ratingComment,setRatingComment]=useState("");
 const [ratingState,setRatingState]=useState("");
 const [ratingStats,setRatingStats]=useState<{average:number|null;count:number;configured:boolean}>({average:null,count:0,configured:false});
 const [adminLogged,setAdminLogged]=useState(false);
 const [adminError,setAdminError]=useState("");
 const [reports,setReports]=useState<any[]>([]);
 const [adminLoading,setAdminLoading]=useState(false);
 const mainRef=useRef<HTMLElement>(null);
 const lenisRef=useRef<Lenis|null>(null);
 const filtered=useMemo(()=>lessons.filter(x=>(x.title+" "+x.desc+" "+x.tag).toLowerCase().includes(search.toLowerCase())),[search]);

 useEffect(()=>{
   gsap.registerPlugin(ScrollTrigger);
   const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const timer=window.setTimeout(()=>setLoading(false),reduceMotion?350:2100);
   if(reduceMotion) return ()=>clearTimeout(timer);

   const lenis=new Lenis({
     duration:1.18,
     easing:(t:number)=>Math.min(1,1.001-Math.pow(2,-10*t)),
     smoothWheel:true,
     syncTouch:false,
     wheelMultiplier:.82,
     touchMultiplier:1.15,
     gestureOrientation:"vertical"
   });
   lenisRef.current=lenis;
   lenis.on("scroll",ScrollTrigger.update);
   const ticker=(time:number)=>lenis.raf(time*1000);
   gsap.ticker.add(ticker);
   gsap.ticker.lagSmoothing(0);

   const ctx=gsap.context(()=>{
     gsap.fromTo(".hero-copy > *",
       {y:30,opacity:0,filter:"blur(7px)"},
       {y:0,opacity:1,filter:"blur(0px)",duration:1.05,stagger:.11,ease:"power4.out",delay:1.85,clearProps:"filter"}
     );
   },mainRef);
   return ()=>{
     clearTimeout(timer);
     gsap.ticker.remove(ticker);
     lenis.off("scroll",ScrollTrigger.update);
     lenis.destroy();
     lenisRef.current=null;
     ScrollTrigger.getAll().forEach(trigger=>trigger.kill());
     ctx.revert();
   };
 },[]);
 useEffect(()=>{
   if(loading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
   const ctx=gsap.context(()=>{
     const items=gsap.utils.toArray<HTMLElement>(".page-wrap .reveal");
     items.forEach((item,index)=>{
       gsap.fromTo(item,{y:26,opacity:0,filter:"blur(5px)"},{
         y:0,opacity:1,filter:"blur(0px)",duration:.85,delay:index<2?.08:0,
         ease:"power3.out",clearProps:"filter",
         scrollTrigger:{trigger:item,start:"top 91%",once:true}
       });
     });
   },mainRef);
   return ()=>ctx.revert();
 },[active,lesson,loading]);
 useEffect(()=>{fetch("/api/rating").then(r=>r.json()).then(d=>setRatingStats(d)).catch(()=>{});},[]);
 useEffect(()=>{
   const params=new URLSearchParams(window.location.search);
   if(params.get("developer")==="1") setActive("developer");
   const authError=params.get("auth_error");
   if(authError){const messages:Record<string,string>={not_allowed:"Akun Google ini tidak diizinkan sebagai Developer.",not_configured:"Google login belum dikonfigurasi.",oauth_failed:"Login Google gagal. Coba lagi.",missing_code:"Kode login Google tidak ditemukan."};setAdminError(messages[authError]||"Login Google gagal.");}
 },[]);
 useEffect(()=>{
   if(active!=="developer") return;
   let cancelled=false;
   setAdminLoading(true);
   fetch("/api/admin/reports",{cache:"no-store"}).then(async r=>({ok:r.ok,data:await r.json()})).then(({ok,data})=>{
     if(cancelled)return;
     if(ok){setAdminLogged(true);setReports(data.reports||[]);setAdminError("");}
     else{setAdminLogged(false);if(data.error)setAdminError(data.error);}
   }).catch(()=>{if(!cancelled)setAdminError("Tidak dapat menghubungi server.");}).finally(()=>{if(!cancelled)setAdminLoading(false);});
   return ()=>{cancelled=true;};
 },[active]);
 async function submitReport(e:React.FormEvent){e.preventDefault();setReportState("Mengirim laporan…");try{const r=await fetch("/api/report",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...report,page:active})});const d=await r.json();setReportState(r.ok?d.message:d.error);if(r.ok)setReport({category:"Bug",title:"",description:"",contact:""});}catch{setReportState("Koneksi bermasalah. Coba lagi.");}}
 async function submitRating(e:React.FormEvent){e.preventDefault();setRatingState("Mengirim rating…");try{const r=await fetch("/api/rating",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({stars,comment:ratingComment})});const d=await r.json();setRatingState(r.ok?"Terima kasih atas rating kamu!":d.error);if(r.ok){setStars(0);setRatingComment("");const s=await fetch("/api/rating").then(x=>x.json());setRatingStats(s);}}catch{setRatingState("Koneksi bermasalah. Coba lagi.");}}
 async function loginGoogle(){setAdminError("");try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:`${window.location.origin}/auth/callback?next=/?developer=1`,queryParams:{prompt:"select_account"}}});if(error)setAdminError(error.message);}catch(error){setAdminError(error instanceof Error?error.message:"Google login belum dikonfigurasi.");}}
 async function logoutGoogle(){const supabase=createSupabaseBrowserClient();await supabase.auth.signOut();setAdminLogged(false);setReports([]);setAdminError("");}
 async function loadReports(){setAdminLoading(true);const r=await fetch("/api/admin/reports");const d=await r.json();if(r.ok)setReports(d.reports||[]);else setAdminError(d.error);setAdminLoading(false);}
 async function updateReport(id:number,status:string){const r=await fetch("/api/admin/reports",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});if(r.ok)loadReports();else{const d=await r.json();setAdminError(d.error);}}
 function go(id:Section){setActive(id);setMobile(false);setLesson(null);if(lenisRef.current)lenisRef.current.scrollTo(0,{duration:1.05,easing:(t:number)=>Math.min(1,1.001-Math.pow(2,-10*t))});else window.scrollTo({top:0,behavior:"smooth"});}

 return <main ref={mainRef} className="app-shell">
  <AnimatePresence>{loading&&<motion.div className="intro-screen" initial={{opacity:1}} exit={{opacity:0,transition:{duration:.65}}}><div className="intro-stars"></div><div className="intro-orbit"><span></span></div><div className="intro-core"><Orbit size={26}/></div><p className="intro-overline">AN EXPLORATION BEGINS</p><h1>Selamat Datang Di <em>ASTROVERSE</em></h1><p className="intro-sub">Menjelajahi Pengetahuan Luar Angkasa</p><div className="intro-progress"><i/></div><span className="intro-credit">ZAKSS</span></motion.div>}</AnimatePresence>
  <aside className={mobile?"sidebar open":"sidebar"}><div className="brand"><div className="brand-mark"><Orbit size={22}/></div><div><b>ASTROVERSE</b><small>JELAJAHI ALAM SEMESTA</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X size={18}/></button></div><div className="side-label">EKSPEDISI</div>{navItems.map(n=><button key={n.id} onClick={()=>go(n.id)} className={"nav-link "+(active===n.id?"active":"")}><n.icon size={17}/><span>{n.label}</span></button>)}<div className="side-label secondary-label">KOMUNITAS</div><button className={"nav-link "+(active==="report"?"active":"")} onClick={()=>go("report")}><CircleHelp size={17}/><span>Laporkan masalah</span></button><button className={"nav-link "+(active==="rating"?"active":"")} onClick={()=>go("rating")}><Star size={17}/><span>Rating pengunjung</span></button><div className="sidebar-bottom"><div className="side-orbit"><span/></div><p>Rasa ingin tahu adalah awal dari setiap penemuan.</p><small>ASTROVERSE · ZAKSS</small></div></aside>
  <section className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(true)}><Menu/></button><div className="breadcrumb">ASTROVERSE <span>/</span> {navItems.find(x=>x.id===active)?.label||({report:"Laporkan masalah",rating:"Rating pengunjung",developer:"Developer"} as any)[active]}</div><div className="top-actions"><span className="live-dot"/><span className="status-text">SPACE KNOWLEDGE PROJECT</span><span className="top-mark">Z</span></div></header>
  <AnimatePresence mode="wait">
  <motion.div key={active+(lesson===null?"":String(lesson))} className="page-wrap" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.46,ease:[.22,1,.36,1]}}>
  {active==="home"&&<div className="content">
   <div className="eyebrow reveal"><span className="eyebrow-line"/> PLATFORM EDUKASI ASTRONOMI</div>
   <section className="hero"><div className="hero-copy"><div className="hero-kicker"><span className="pulse-dot"/> A WINDOW INTO THE COSMOS</div><h1>Alam semesta<br/>menunggu untuk<br/><em>dipahami.</em></h1><p>Jelajahi dunia di luar Bumi melalui sains, sejarah misi antariksa, arsip dokumen asli, dan simulasi Tata Surya tiga dimensi.</p><div className="hero-buttons"><button className="primary-btn" onClick={()=>go("learn")}>Mulai menjelajah <ArrowRight size={16}/></button><button className="ghost-btn" onClick={()=>go("explore")}>Lihat Tata Surya 3D <Orbit size={15}/></button></div><div className="hero-meta"><span>01 / ILMU ASTRONOMI</span><span>02 / SEJARAH ANTARIKSA</span></div></div><div className="hero-visual"><div className="hero-visual-label">EARTH · SOL SYSTEM / 001</div><div className="hero-earth"><div className="earth-clouds"/></div><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-moon"/><span className="hero-coord">14° 36' N<br/>SOL / 149.6M KM</span></div></section>
   <div className="section-heading reveal"><div><div className="eyebrow">PILIH ARAH PENJELAJAHAN</div><h2>Mulai dari <em>rasa ingin tahu.</em></h2></div></div>
   <div className="feature-grid"><button className="feature-tile reveal" onClick={()=>go("explore")}><span className="tile-index">01 / SIMULASI</span><Orbit size={25}/><h3>Tata Surya 3D</h3><p>Amati planet bertekstur dan berotasi dalam ruang tiga dimensi.</p><ArrowDownRight size={18}/></button><button className="feature-tile reveal" onClick={()=>go("history")}><span className="tile-index">02 / LINIMASA</span><Rocket size={25}/><h3>Sejarah Antariksa</h3><p>Ikuti perjalanan manusia dari satelit pertama hingga teleskop modern.</p><ArrowDownRight size={18}/></button><button className="feature-tile reveal" onClick={()=>go("archive")}><span className="tile-index">03 / SUMBER PRIMER</span><FileText size={25}/><h3>Arsip Dokumen</h3><p>Baca transkrip, jurnal, laporan, dan dokumen resmi.</p><ArrowDownRight size={18}/></button></div>
   <div className="section-heading reveal"><div><div className="eyebrow">DELAPAN DUNIA</div><h2>Kenali tetangga <em>kosmik kita.</em></h2></div><button className="text-link" onClick={()=>go("explore")}>Buka simulasi <ArrowRight size={15}/></button></div><div className="planet-row">{planets.map((p,i)=><button key={p.name} onClick={()=>{setSelected(i);go("explore")}}><span className="planet-dot" style={{"--planet":p.color} as React.CSSProperties}/>{p.name}</button>)}</div>
   <div className="source-note reveal"><span>SUMBER VISUAL</span><p>Tekstur planet dari Solar System Scope, berbasis data NASA/JPL dan berlisensi CC BY 4.0. Materi sejarah merujuk arsip resmi NASA.</p></div>
  </div>}
  {active==="learn"&&<div className="content page-content"><div className="eyebrow">PUSAT PENGETAHUAN / 01</div><h1 className="page-title">Ruang <em>belajar.</em></h1><p className="page-intro">Materi astronomi yang disusun bertahap. Pilih topik untuk membaca ringkasan pembelajaran.</p><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari topik astronomi…"/><span>{filtered.length} TOPIK</span></div>{lesson===null?<div className="lesson-grid">{filtered.map((l,i)=><button key={l.title} className="lesson-card reveal" onClick={()=>setLesson(lessons.indexOf(l))}><div className="lesson-top"><span>{l.tag}</span><span>0{i+1}</span></div><h3>{l.title}</h3><p>{l.desc}</p><div className="lesson-foot">{l.level} · {l.time}<ArrowRight size={16}/></div></button>)}</div>:<article className="lesson-reading"><button className="back-link" onClick={()=>setLesson(null)}>← Kembali ke materi</button><span className="eyebrow">{lessons[lesson].tag}</span><h2>{lessons[lesson].title}</h2><p>{lessons[lesson].body}</p><p className="reading-source">Materi pengantar. Gunakan tautan arsip dan sumber ilmiah untuk pendalaman.</p><button className="primary-btn" onClick={()=>go("archive")}>Lihat sumber dokumen <ArrowRight size={15}/></button></article>}</div>}
  {active==="explore"&&<div className="content page-content"><div className="eyebrow">SIMULASI INTERAKTIF / 02</div><h1 className="page-title">Tata Surya <em>3D.</em></h1><p className="page-intro">Planet memakai peta tekstur berbasis data misi antariksa. Rotasi dan pencahayaan berjalan secara real-time; ukuran dan jarak disederhanakan agar seluruh objek terlihat.</p><div className="scene-frame"><SpaceScene selected={selected}/><div className="scene-overlay"><span>LIVE 3D MODEL</span><span>TEXTURE SOURCE · SOLAR SYSTEM SCOPE / CC BY 4.0</span></div></div><div className="planet-picker">{planets.map((p,i)=><button key={p.name} className={selected===i?"chosen":""} onClick={()=>setSelected(i)}><span className="planet-dot" style={{"--planet":p.color} as React.CSSProperties}/>{p.name}</button>)}</div><div className="planet-profile"><div><span className="eyebrow">{planets[selected].type} / PLANET {String(selected+1).padStart(2,"0")}</span><h2>{planets[selected].name}<i>.</i></h2><p>{planets[selected].desc}</p></div><div className="planet-facts"><div><small>JARAK DARI MATAHARI</small><b>{planets[selected].distance}</b></div><div><small>PERIODE ORBIT</small><b>{planets[selected].year}</b></div><div><small>PERIODE ROTASI</small><b>{planets[selected].day}</b></div><div><small>FAKTA</small><b>{planets[selected].fact}</b></div></div></div></div>}
  {active==="history"&&<div className="content page-content"><div className="eyebrow">CATATAN PERJALANAN MANUSIA / 03</div><h1 className="page-title">Sejarah <em>antariksa.</em></h1><p className="page-intro">Tonggak penting eksplorasi ruang angkasa. Setiap peristiwa dilengkapi rujukan sumber sejarah agar bisa ditelusuri kembali.</p><div className="timeline">{events.map((ev,i)=><article key={ev.year} className="timeline-item reveal"><div className="timeline-year">{ev.year}</div><div className="timeline-marker"/><div className="timeline-copy"><span>{ev.tag}</span><h3>{ev.name}</h3><p>{ev.desc}</p><a href={ev.source} target="_blank" rel="noreferrer">Buka sumber sejarah <ExternalLink size={13}/></a></div></article>)}</div></div>}
  {active==="archive"&&<div className="content page-content"><div className="eyebrow">SUMBER PRIMER & REFERENSI / 04</div><h1 className="page-title">Arsip <em>dokumen.</em></h1><p className="page-intro">Kumpulan dokumen dan arsip institusi resmi. Tautan mengarah ke sumber aslinya, bukan salinan yang tidak jelas asal-usulnya.</p><div className="archive-list">{archives.map((a,i)=><article className="archive-item reveal" key={a.title}><div className="archive-number">0{i+1}</div><div><span>{a.type}</span><h3>{a.title}</h3><p>{a.desc}</p></div><a href={a.url} target="_blank" rel="noreferrer" aria-label={"Buka "+a.title}><ExternalLink size={18}/></a></article>)}</div><p className="archive-footnote">Dokumen dan arsip dimiliki oleh lembaga penerbit masing-masing. ASTROVERSE menyediakan tautan rujukan dan tidak mengklaim kepemilikan atas dokumen tersebut.</p></div>}
  {active==="report"&&<div className="content page-content narrow-page"><div className="eyebrow">KIRIM MASUKAN / SUPPORT</div><h1 className="page-title">Temukan <em>masalah?</em></h1><p className="page-intro">Bantu kami memperbaiki ASTROVERSE. Jelaskan apa yang terjadi dan di halaman mana masalah ditemukan.</p><form className="feedback-form" onSubmit={submitReport}><label>Kategori<select value={report.category} onChange={e=>setReport({...report,category:e.target.value})}><option>Bug</option><option>Kesalahan informasi</option><option>Tampilan</option><option>Saran fitur</option><option>Lainnya</option></select></label><label>Judul laporan<input required minLength={4} maxLength={120} value={report.title} onChange={e=>setReport({...report,title:e.target.value})} placeholder="Contoh: Planet tidak tampil di simulasi"/></label><label>Deskripsi<textarea required minLength={12} maxLength={3000} rows={6} value={report.description} onChange={e=>setReport({...report,description:e.target.value})} placeholder="Jelaskan langkah yang dilakukan dan apa yang muncul…"/></label><label>Kontak (opsional)<input maxLength={120} value={report.contact} onChange={e=>setReport({...report,contact:e.target.value})} placeholder="Email atau cara menghubungi kamu"/></label><button className="primary-btn" type="submit"><Send size={15}/> Kirim laporan</button>{reportState&&<p className="form-state">{reportState}</p>}</form><p className="privacy-note"><ShieldCheck size={15}/> Informasi kontak bersifat opsional. Jangan sertakan kata sandi atau informasi pribadi sensitif.</p></div>}
  {active==="rating"&&<div className="content page-content narrow-page"><div className="eyebrow">SUARA PENGUNJUNG / FEEDBACK</div><h1 className="page-title">Bagaimana <em>pengalamanmu?</em></h1><p className="page-intro">Beri penilaian untuk membantu kami mengembangkan platform ini.</p><div className="rating-summary"><div><strong>{ratingStats.average===null?"—":ratingStats.average.toFixed(1)}</strong><span>/ 5</span></div><div><div className="rating-stars">★★★★★</div><p>{ratingStats.count} penilaian pengunjung</p></div></div><form className="feedback-form rating-form" onSubmit={submitRating}><label>Penilaian kamu</label><div className="star-picker">{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>setStars(n)} aria-label={n+" bintang"} className={n<=stars?"star-active":""}><Star size={31} fill={n<=stars?"currentColor":"none"}/></button>)}</div><label>Komentar (opsional)<textarea rows={4} maxLength={500} value={ratingComment} onChange={e=>setRatingComment(e.target.value)} placeholder="Apa yang paling kamu suka atau perlu ditingkatkan?"/></label><button className="primary-btn" type="submit" disabled={!stars}>Kirim rating</button>{ratingState&&<p className="form-state">{ratingState}</p>}</form>{!ratingStats.configured&&<p className="setup-hint">Penyimpanan rating akan aktif setelah database proyek dikonfigurasi.</p>}</div>}
  {active==="developer"&&<div className="content page-content narrow-page"><div className="eyebrow">PRIVATE SIGN-IN / GOOGLE</div><h1 className="page-title">Developer <em>desk.</em></h1>{!adminLogged?<><p className="page-intro">Dashboard internal tidak ditampilkan di navigasi publik. Login hanya diterima dari akun Google Developer yang sudah diizinkan.</p><div className="feedback-form"><button className="primary-btn" type="button" onClick={loginGoogle}><Globe2 size={16}/> Lanjutkan dengan Google</button>{adminError&&<p className="form-state">{adminError}</p>}</div></>:<div className="admin-panel"><div className="admin-heading"><div><h2>Laporan pengunjung</h2><p>{reports.length} laporan tersimpan</p></div><div style={{display:"flex",gap:8}}><button className="ghost-btn" onClick={loadReports}>Refresh</button><button className="ghost-btn" onClick={logoutGoogle}>Keluar</button></div></div>{adminError&&<p className="form-state">{adminError}</p>}{adminLoading?<p>Memuat laporan…</p>:reports.length===0?<p className="empty-state">Belum ada laporan masuk.</p>:reports.map(r=><article className="report-row" key={r.id}><div className="report-row-top"><span>{r.category}</span><time>{new Date(r.created_at).toLocaleString("id-ID")}</time></div><h3>{r.title}</h3><p>{r.description}</p><small>Halaman: {r.page} {r.contact?" · Kontak: "+r.contact:""}</small><div className="report-actions"><span className={"status-pill "+r.status}>{r.status}</span><select value={r.status} onChange={e=>updateReport(r.id,e.target.value)}><option value="new">Baru</option><option value="reviewing">Ditinjau</option><option value="resolved">Selesai</option></select></div></article>)}</div>}</div>}
  </motion.div></AnimatePresence>
  <footer><span>© 2026 ASTROVERSE</span><span>MENJELAJAHI PENGETAHUAN LUAR ANGKASA</span><span>DEVELOPED BY ZAKSS</span></footer>
  </section>
 </main>;
}
