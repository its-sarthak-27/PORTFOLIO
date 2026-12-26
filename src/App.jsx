import {lazy,Suspense,useRef} from "react";
import {Navigate,Routes,Route,useLocation} from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
const ProjectsPage=lazy(()=>import("./pages/Projects/ProjectsPage"));
const JourneyPage=lazy(()=>import("./pages/Journey/JourneyPage"));
const PhotographyPage=lazy(()=>import("./pages/Photography/PhotographyPage"));
const NotFound=lazy(()=>import("./pages/NotFound"));
export default function App(){
 const location=useLocation(),isHome=location.pathname==="/",isArchive=location.pathname==="/photography",homeVisited=useRef(false),archiveVisited=useRef(false);if(isHome)homeVisited.current=true;if(isArchive)archiveVisited.current=true;
 return <MainLayout><ScrollToTop/>
 {/* Once visited, preserve the home tree while a detail page is open. This avoids rebuilding
     hundreds of nodes and restarting section animation effects on every Back navigation.
     Hidden takes it out of layout, focus order and the accessibility tree. */}
 {homeVisited.current&&<div data-home-root hidden={!isHome} style={{display:isHome?"contents":"none"}}><Home/></div>}
 <Suspense fallback={<div aria-hidden="true" style={{minHeight:"100svh"}}/>}>{archiveVisited.current&&<div data-photo-root hidden={!isArchive} style={{display:isArchive?"contents":"none"}}><PhotographyPage active={isArchive}/></div>}<Routes>
 <Route path="/" element={null}/><Route path="/projects" element={<ProjectsPage/>}/><Route path="/journey" element={<JourneyPage/>}/>
 <Route path="/photography" element={null}/><Route path="/gallery" element={<Navigate to="/photography" replace/>}/><Route path="/art-gallery" element={<Navigate to="/photography" replace/>}/>
 <Route path="/skills" element={<Navigate to="/#skills" replace/>}/><Route path="/contact" element={<Navigate to="/#contact" replace/>}/><Route path="*" element={<NotFound/>}/>
 </Routes></Suspense></MainLayout>
}
