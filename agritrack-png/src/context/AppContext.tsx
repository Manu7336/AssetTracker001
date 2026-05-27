import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup,
  User as FirebaseUser
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  addDoc,
  collection, 
  query, 
  where, 
  onSnapshot 
} from "firebase/firestore";
import {
  db,
  auth,
  handleFirestoreError,
  OperationType
} from "../firebase";
import { 
  UserProfile, 
  Organization, 
  Farm, 
  Asset, 
  Livestock, 
  MaintenanceTask, 
  Inspection, 
  AuditLog, 
  AppNotification
} from "../types";

interface AppContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  organization: Organization | null;
  farms: Farm[];
  assets: Asset[];
  livestock: Livestock[];
  maintenance: MaintenanceTask[];
  inspections: Inspection[];
  auditLogs: AuditLog[];
  orgUsers: UserProfile[];
  notifications: AppNotification[];
  loading: boolean;
  isOnline: boolean;
  
  // Auth actions
  loginEmail: (email: string, pass: string) => Promise<void>;
  signupEmail: (email: string, pass: string, name: string, orgName: string, role: "Admin" | "Manager" | "Staff") => Promise<void>;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  setupProfile: (name: string, orgName: string, role: "Admin" | "Manager" | "Staff") => Promise<void>;
  loginLocalGuest: (fullName?: string, orgName?: string) => Promise<void>;
  isGuestSession: boolean;

  // Firestore actions
  addFarm: (farm: Omit<Farm, "id" | "orgId" | "createdAt">) => Promise<void>;
  addAsset: (asset: Omit<Asset, "id" | "orgId" | "createdAt" | "updatedAt">) => Promise<void>;
  updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
  addLivestock: (animal: Omit<Livestock, "id" | "orgId" | "createdAt" | "updatedAt">) => Promise<void>;
  updateLivestock: (id: string, updates: Partial<Livestock>) => Promise<void>;
  addMaintenance: (task: Omit<MaintenanceTask, "id" | "orgId" | "createdAt">) => Promise<void>;
  updateMaintenance: (id: string, updates: Partial<MaintenanceTask>) => Promise<void>;
  addInspection: (insp: Omit<Inspection, "id" | "orgId" | "timestamp">) => Promise<void>;
  logActivity: (action: string, details: string) => Promise<void>;
  addDemoData: () => Promise<void>;
  markNotificationRead: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [livestock, setLivestock] = useState<Livestock[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceTask[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [orgUsers, setOrgUsers] = useState<UserProfile[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isGuestSession, setIsGuestSession] = useState(false);

  // Monitor network status
  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      // Trigger notification
      addLocalNotification("sync", "Connection Restored", "Syncing off-line edits back to Firebase safely.");
    };
    const goOffline = () => {
      setIsOnline(false);
      addLocalNotification("sync", "Offline Mode Active", "AgriTrack is now saving records locally. Changes will match up when online.");
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Listen to Auth State
  useEffect(() => {
    const isGuest = localStorage.getItem("agritrack_guest_session") === "true";
    if (isGuest) {
      setIsGuestSession(true);
      const savedUser = { uid: "local-guest", email: "guest@agritrack.org.pg", displayName: "PNG Guest Officer" };
      setUser(savedUser as any);
      
      const savedProfile = localStorage.getItem("agritrack_guest_profile");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      
      const savedOrg = localStorage.getItem("agritrack_guest_org");
      if (savedOrg) setOrganization(JSON.parse(savedOrg));
      
      const savedFarms = localStorage.getItem("agritrack_guest_farms");
      if (savedFarms) setFarms(JSON.parse(savedFarms));
      
      const savedAssets = localStorage.getItem("agritrack_guest_assets");
      if (savedAssets) setAssets(JSON.parse(savedAssets));
      
      const savedLivestock = localStorage.getItem("agritrack_guest_livestock");
      if (savedLivestock) setLivestock(JSON.parse(savedLivestock));
      
      const savedMaint = localStorage.getItem("agritrack_guest_maintenance");
      if (savedMaint) setMaintenance(JSON.parse(savedMaint));
      
      const savedInsp = localStorage.getItem("agritrack_guest_inspections");
      if (savedInsp) setInspections(JSON.parse(savedInsp));
      
      const savedLogs = localStorage.getItem("agritrack_guest_audit_logs");
      if (savedLogs) setAuditLogs(JSON.parse(savedLogs));
      
      const savedUsers = localStorage.getItem("agritrack_guest_users");
      if (savedUsers) setOrgUsers(JSON.parse(savedUsers));
      
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (srvUser) => {
      setUser(srvUser);
      if (srvUser) {
        // Fetch User Profile
        try {
          const userDocRef = doc(db, "users", srvUser.uid);
          const userSnap = await getDoc(userDocRef);
          
          if (userSnap.exists()) {
            const up = userSnap.data() as UserProfile;
            setProfile(up);
            
            // Get Organization Details
            const orgDoc = await getDoc(doc(db, "organizations", up.orgId));
            if (orgDoc.exists()) {
              setOrganization(orgDoc.data() as Organization);
            }
          } else {
            setProfile(null);
            setOrganization(null);
          }
        } catch (err) {
          console.error("Error fetching user stats", err);
        }
      } else {
        setProfile(null);
        setOrganization(null);
        setFarms([]);
        setAssets([]);
        setLivestock([]);
        setMaintenance([]);
        setInspections([]);
        setAuditLogs([]);
        setOrgUsers([]);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Fetch real-time collections scoped by OrgID when user profile is loaded
  useEffect(() => {
    if (!profile?.orgId || isGuestSession) return;

    const orgId = profile.orgId;

    // Subscriptions array
    const unsubscribes: (() => void)[] = [];

    // Sub to members
    const qUsers = query(collection(db, "users"), where("orgId", "==", orgId));
    const unsubUsers = onSnapshot(qUsers, (snap) => {
      const list: UserProfile[] = [];
      snap.forEach(d => list.push(d.data() as UserProfile));
      setOrgUsers(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "users"));
    unsubscribes.push(unsubUsers);

    // Sub to Farms
    const qFarms = query(collection(db, "farms"), where("orgId", "==", orgId));
    const unsubFarms = onSnapshot(qFarms, (snap) => {
      const list: Farm[] = [];
      snap.forEach(d => list.push(d.data() as Farm));
      setFarms(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "farms"));
    unsubscribes.push(unsubFarms);

    // Sub to Assets
    const qAssets = query(collection(db, "assets"), where("orgId", "==", orgId));
    const unsubAssets = onSnapshot(qAssets, (snap) => {
      const list: Asset[] = [];
      snap.forEach(d => list.push(d.data() as Asset));
      setAssets(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "assets"));
    unsubscribes.push(unsubAssets);

    // Sub to Livestock
    const qLivestock = query(collection(db, "livestock"), where("orgId", "==", orgId));
    const unsubLivestock = onSnapshot(qLivestock, (snap) => {
      const list: Livestock[] = [];
      snap.forEach(d => list.push(d.data() as Livestock));
      setLivestock(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "livestock"));
    unsubscribes.push(unsubLivestock);

    // Sub to Maintenance
    const qMaint = query(collection(db, "maintenance"), where("orgId", "==", orgId));
    const unsubMaint = onSnapshot(qMaint, (snap) => {
      const list: MaintenanceTask[] = [];
      snap.forEach(d => list.push(d.data() as MaintenanceTask));
      setMaintenance(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "maintenance"));
    unsubscribes.push(unsubMaint);

    // Sub to Inspections
    const qInsp = query(collection(db, "inspections"), where("orgId", "==", orgId));
    const unsubInsp = onSnapshot(qInsp, (snap) => {
      const list: Inspection[] = [];
      snap.forEach(d => list.push(d.data() as Inspection));
      setInspections(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "inspections"));
    unsubscribes.push(unsubInsp);

    // Sub to Activities/Audit Logs
    const qAct = query(collection(db, "activities"), where("orgId", "==", orgId));
    const unsubAct = onSnapshot(qAct, (snap) => {
      const list: AuditLog[] = [];
      snap.forEach(d => list.push(d.data() as AuditLog));
      // Sort desc
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setAuditLogs(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "activities"));
    unsubscribes.push(unsubAct);

    return () => {
      unsubscribes.forEach(un => un());
    };
  }, [profile?.orgId]);

  // Monitor assets & livestock weights to generate automatic reminders & alerts in notifications
  useEffect(() => {
    if (assets.length === 0 && livestock.length === 0) return;

    const newNotifications: AppNotification[] = [];

    // Check Upcoming Maintenance Tasks
    assets.forEach(asset => {
      if (asset.nextServiceDate) {
        const nextDate = new Date(asset.nextServiceDate);
        const diffDays = Math.ceil((nextDate.getTime() - Date.now()) / (1000 * 3600 * 24));
        if (diffDays >= 0 && diffDays <= 7) {
          newNotifications.push({
            id: `maint-rem-${asset.id}`,
            type: "maintenance",
            title: "Upcoming Action Needed",
            message: `Service maintenance scheduled for ${asset.name} (ID: ${asset.id.slice(0,6)}) in ${diffDays} days (${asset.nextServiceDate}).`,
            timestamp: new Date().toISOString(),
            read: false,
          });
        }
      }
    });

    // Check Sick Livestock Alerts
    livestock.forEach(animal => {
      if (animal.healthStatus === "Sick" || animal.healthStatus === "Quarantined") {
        newNotifications.push({
          id: `health-alert-${animal.id}`,
          type: "health",
          title: "Livestock Health Advisory",
          message: `${animal.category} (${animal.breed}) tag #${animal.qrTag || animal.id.slice(0,6)} is noted as "${animal.healthStatus}". Check treatment guidelines immediately.`,
          timestamp: new Date().toISOString(),
          read: false,
        });
      }
    });

    setNotifications(prev => {
      // Avoid duplicating
      const merged = [...prev];
      newNotifications.forEach(notif => {
        if (!merged.some(m => m.id === notif.id)) {
          merged.push(notif);
        }
      });
      return merged;
    });

  }, [assets, livestock]);

  const addLocalNotification = (type: any, title: string, message: string) => {
    const notif: AppNotification = {
      id: `local-${Date.now()}-${Math.random()}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // AUTH ACTIONS
  const loginEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const signupEmail = async (email: string, pass: string, name: string, orgName: string, role: "Admin" | "Manager" | "Staff") => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const srvUser = cred.user;
      
      // Auto-generate org ID
      const orgId = "org_" + Math.random().toString(36).substring(2, 9);
      
      // 1. Create Organization in Firestore
      await setDoc(doc(db, "organizations", orgId), {
        id: orgId,
        name: orgName,
        createdAt: new Date().toISOString()
      });

      // 2. Create User Profile in Firestore
      const userProfile: UserProfile = {
        id: srvUser.uid,
        name,
        email,
        orgId,
        role,
        createdAt: new Date().toISOString()
      };
      
      await setDoc(doc(db, "users", srvUser.uid), userProfile);
      setProfile(userProfile);
      setOrganization({ id: orgId, name: orgName, createdAt: new Date().toISOString() });
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const loginGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const srvUser = cred.user;

      // Check if user has profile
      const userDocRef = doc(db, "users", srvUser.uid);
      const userSnap = await getDoc(userDocRef);

      if (!userSnap.exists()) {
        // Must let them complete registration in App
        setUser(srvUser);
      } else {
        const up = userSnap.data() as UserProfile;
        setProfile(up);
        const orgDoc = await getDoc(doc(db, "organizations", up.orgId));
        if (orgDoc.exists()) {
          setOrganization(orgDoc.data() as Organization);
        }
      }
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const setupProfile = async (name: string, orgName: string, role: "Admin" | "Manager" | "Staff") => {
    if (!user) throw new Error("No authenticated user session.");
    try {
      const orgId = "org_" + Math.random().toString(36).substring(2, 9);
      
      await setDoc(doc(db, "organizations", orgId), {
        id: orgId,
        name: orgName,
        createdAt: new Date().toISOString()
      });

      const userProfile: UserProfile = {
        id: user.uid,
        name,
        email: user.email || "",
        orgId,
        role,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, "users", user.uid), userProfile);
      setProfile(userProfile);
      setOrganization({ id: orgId, name: orgName, createdAt: new Date().toISOString() });
      
      // Inject demo data
      await addInitialData(orgId, name);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const logout = async () => {
    if (isGuestSession) {
      setIsGuestSession(false);
      localStorage.removeItem("agritrack_guest_session");
      localStorage.removeItem("agritrack_guest_profile");
      localStorage.removeItem("agritrack_guest_org");
      localStorage.removeItem("agritrack_guest_farms");
      localStorage.removeItem("agritrack_guest_assets");
      localStorage.removeItem("agritrack_guest_livestock");
      localStorage.removeItem("agritrack_guest_maintenance");
      localStorage.removeItem("agritrack_guest_inspections");
      localStorage.removeItem("agritrack_guest_audit_logs");
      localStorage.removeItem("agritrack_guest_users");
      setUser(null);
      setProfile(null);
      setOrganization(null);
      return;
    }
    await signOut(auth);
  };

  // DATABASE WRITES WITH ROBUST ERROR CATCHING & AUDIT LOGGING
  const addFarm = async (farmData: Omit<Farm, "id" | "orgId" | "createdAt">) => {
    if (!profile) return;
    const path = "farms";
    try {
      const id = "farm_" + Math.random().toString(36).substring(2, 9);
      const newFarm: Farm = {
        ...farmData,
        id,
        orgId: profile.orgId,
        createdAt: new Date().toISOString()
      };
      if (isGuestSession) {
        const updated = [...farms, newFarm];
        setFarms(updated);
        localStorage.setItem("agritrack_guest_farms", JSON.stringify(updated));
        await logActivity("Created Farm", `Added new farm site: ${farmData.name} (${farmData.province} Province).`);
        return;
      }
      await setDoc(doc(db, path, id), newFarm);
      await logActivity("Created Farm", `Added new farm site: ${farmData.name} (${farmData.province} Province).`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const addAsset = async (assetData: Omit<Asset, "id" | "orgId" | "createdAt" | "updatedAt">) => {
    if (!profile) return;
    const path = "assets";
    try {
      const id = "asset_" + Math.random().toString(36).substring(2, 9);
      const newAsset: Asset = {
        ...assetData,
        id,
        orgId: profile.orgId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      if (isGuestSession) {
        const updated = [...assets, newAsset];
        setAssets(updated);
        localStorage.setItem("agritrack_guest_assets", JSON.stringify(updated));
        await logActivity("Created Asset", `Registered machinery / equipment asset: ${assetData.name}.`);
        return;
      }
      await setDoc(doc(db, path, id), newAsset);
      await logActivity("Created Asset", `Registered machinery / equipment asset: ${assetData.name}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    if (!profile) return;
    const path = `assets/${id}`;
    try {
      if (isGuestSession) {
        const updated = assets.map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a);
        setAssets(updated);
        localStorage.setItem("agritrack_guest_assets", JSON.stringify(updated));
        await logActivity("Updated Asset", `Modified properties for asset ID ${id.slice(0, 7)}.`);
        return;
      }
      const assetRef = doc(db, "assets", id);
      await setDoc(assetRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      await logActivity("Updated Asset", `Modified properties for asset ID ${id.slice(0, 7)}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const addLivestock = async (livestockData: Omit<Livestock, "id" | "orgId" | "createdAt" | "updatedAt">) => {
    if (!profile) return;
    const path = "livestock";
    try {
      const id = "live_" + Math.random().toString(36).substring(2, 9);
      const newAnimal: Livestock = {
        ...livestockData,
        id,
        orgId: profile.orgId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      if (isGuestSession) {
        const updated = [...livestock, newAnimal];
        setLivestock(updated);
        localStorage.setItem("agritrack_guest_livestock", JSON.stringify(updated));
        await logActivity("Created Livestock", `Registered new ${livestockData.category} tagging: RFID ${livestockData.rfidTag || "N/A"}.`);
        return;
      }
      await setDoc(doc(db, path, id), newAnimal);
      await logActivity("Created Livestock", `Registered new ${livestockData.category} tagging: RFID ${livestockData.rfidTag || "N/A"}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateLivestock = async (id: string, updates: Partial<Livestock>) => {
    if (!profile) return;
    const path = `livestock/${id}`;
    try {
      if (isGuestSession) {
        const updated = livestock.map(l => l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l);
        setLivestock(updated);
        localStorage.setItem("agritrack_guest_livestock", JSON.stringify(updated));
        await logActivity("Updated Livestock", `Modified status/file details for animal ID: ${id.slice(0, 7)}.`);
        return;
      }
      const livestockRef = doc(db, "livestock", id);
      await setDoc(livestockRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      await logActivity("Updated Livestock", `Modified status/file details for animal ID: ${id.slice(0, 7)}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const addMaintenance = async (maintData: Omit<MaintenanceTask, "id" | "orgId" | "createdAt">) => {
    if (!profile) return;
    const path = "maintenance";
    try {
      const id = "maint_" + Math.random().toString(36).substring(2, 9);
      const newTask: MaintenanceTask = {
        ...maintData,
        id,
        orgId: profile.orgId,
        createdAt: new Date().toISOString()
      };
      if (isGuestSession) {
        const updated = [...maintenance, newTask];
        setMaintenance(updated);
        localStorage.setItem("agritrack_guest_maintenance", JSON.stringify(updated));
        await logActivity("Created Maintenance", `Scheduled repair ticket on asset ID: ${maintData.assetId.slice(0,7)}.`);
        return;
      }
      await setDoc(doc(db, path, id), newTask);
      await logActivity("Created Maintenance", `Scheduled repair ticket on asset ID: ${maintData.assetId.slice(0,7)}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const updateMaintenance = async (id: string, updates: Partial<MaintenanceTask>) => {
    if (!profile) return;
    const path = `maintenance/${id}`;
    try {
      if (isGuestSession) {
        const updated = maintenance.map(m => m.id === id ? { ...m, ...updates } : m);
        setMaintenance(updated);
        localStorage.setItem("agritrack_guest_maintenance", JSON.stringify(updated));
        await logActivity("Updated Maintenance", `Updated condition of maintenance ticket ID: ${id.slice(0,7)}.`);
        return;
      }
      const taskRef = doc(db, "maintenance", id);
      await setDoc(taskRef, updates, { merge: true });
      await logActivity("Updated Maintenance", `Updated condition of maintenance ticket ID: ${id.slice(0,7)}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const addInspection = async (inspData: Omit<Inspection, "id" | "orgId" | "timestamp">) => {
    if (!profile) return;
    const path = "inspections";
    try {
      const id = "insp_" + Math.random().toString(36).substring(2, 9);
      const newInsp: Inspection = {
        ...inspData,
        id,
        orgId: profile.orgId,
        timestamp: new Date().toISOString()
      };
      if (isGuestSession) {
        const updated = [...inspections, newInsp];
        setInspections(updated);
        localStorage.setItem("agritrack_guest_inspections", JSON.stringify(updated));
        await logActivity("Submitted Inspection", `Staff (${profile.name}) logged inspection for target: ${inspData.targetName}.`);
        return;
      }
      await setDoc(doc(db, path, id), newInsp);
      await logActivity("Submitted Inspection", `Staff (${profile.name}) logged inspection for target: ${inspData.targetName}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const logActivity = async (action: string, details: string) => {
    if (!profile) return;
    const path = "activities";
    const id = "act_" + Math.random().toString(36).substring(2, 9);
    const log: AuditLog = {
      id,
      orgId: profile.orgId,
      userId: profile.id,
      userName: profile.name,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    if (isGuestSession) {
      const updated = [log, ...auditLogs];
      setAuditLogs(updated);
      localStorage.setItem("agritrack_guest_audit_logs", JSON.stringify(updated));
      return;
    }
    try {
      await setDoc(doc(db, path, id), log);
    } catch (err) {
      console.error("Error creating audit activity", err);
    }
  };

  const addDemoData = async () => {
    if (isGuestSession) return;
    if (!profile?.orgId) return;
    await addInitialData(profile.orgId, profile.name);
  };

  // Helper to inject beautiful initial PNG agriculture demo data to make experience stellar
  const addInitialData = async (orgId: string, currentUserName: string) => {
    // 1. Add Farms
    const demoFarms: Farm[] = [
      {
        id: "farm_1",
        orgId,
        name: "Markham Cattle Station",
        province: "Morobe",
        district: "Huon Gulf",
        latitude: -6.5513,
        longitude: 146.5878,
        size: 450,
        owner: currentUserName,
        type: "Livestock",
        createdAt: new Date().toISOString()
      },
      {
        id: "farm_2",
        orgId,
        name: "Wahgi Coffee & Tea Estate",
        province: "Western Highlands",
        district: "Anglimp-South Wahgi",
        latitude: -5.8778,
        longitude: 144.4025,
        size: 320,
        owner: currentUserName,
        type: "Mixed Farming",
        createdAt: new Date().toISOString()
      },
      {
        id: "farm_3",
        orgId,
        name: "Kokopo Cocoa Plantation",
        province: "East New Britain",
        district: "Kokopo",
        latitude: -4.3414,
        longitude: 152.2713,
        size: 180,
        owner: currentUserName,
        type: "Agriculture",
        createdAt: new Date().toISOString()
      }
    ];

    for (const f of demoFarms) {
      await setDoc(doc(db, "farms", f.id), f);
    }

    // 2. Add Assets
    const demoAssets: Asset[] = [
      {
        id: "asset_1",
        orgId,
        name: "John Deere 5075E Tractor",
        category: "Machinery",
        serialNumber: "JD75E-8401AA",
        purchaseDate: "2024-03-12",
        purchaseCost: 45000,
        currentValue: 38000,
        assignedFarmId: "farm_1",
        assignedStaffId: profile?.id || "admin_1",
        status: "Active",
        condition: "Good",
        lastServiceDate: "2026-02-10",
        nextServiceDate: "2026-08-10",
        notes: "Heavy use in paddock 2 for grass mowing.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "asset_2",
        orgId,
        name: "Solar Well Pump & Storage System",
        category: "Solar Systems",
        serialNumber: "SLP-9488-W",
        purchaseDate: "2025-01-20",
        purchaseCost: 15000,
        currentValue: 14200,
        assignedFarmId: "farm_1",
        assignedStaffId: profile?.id || "admin_1",
        status: "Active",
        condition: "Excellent",
        lastServiceDate: "2026-04-15",
        nextServiceDate: "2026-10-15",
        notes: "Powers water distribution for pastures.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "asset_3",
        orgId,
        name: "Kubota Rough Terrain Ute",
        category: "Vehicles",
        serialNumber: "KB-RTX-2041",
        purchaseDate: "2023-11-05",
        purchaseCost: 22000,
        currentValue: 15400,
        assignedFarmId: "farm_2",
        assignedStaffId: "staff_1",
        status: "Maintenance",
        condition: "Fair",
        lastServiceDate: "2026-05-01",
        nextServiceDate: "2026-05-30",
        notes: "Requires cylinder block checks.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    for (const a of demoAssets) {
      await setDoc(doc(db, "assets", a.id), a);
    }

    // 3. Add Livestock
    const demoLivestock: Livestock[] = [
      {
        id: "live_1",
        orgId,
        rfidTag: "RF-982-1049-C",
        qrTag: "QR-ATH-001",
        breed: "Brahman Cross",
        category: "Cattle",
        sex: "Male",
        birthDate: "2024-05-15",
        weight: 420,
        farmId: "farm_1",
        paddock: "Paddock 4B (Markham)",
        healthStatus: "Healthy",
        vaccinationRecords: [
          { date: "2025-06-12", vaccineName: "Anthrax Vaccine", staffId: profile?.id || "admin_1", notes: "Annual coverage." }
        ],
        medicalTreatments: [],
        breedingHistory: [],
        purchasePrice: 1200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "live_2",
        orgId,
        rfidTag: "RF-982-1052-C",
        qrTag: "QR-ATH-002",
        breed: "Brahman Heifer",
        category: "Cattle",
        sex: "Female",
        birthDate: "2024-08-22",
        weight: 380,
        farmId: "farm_1",
        paddock: "Paddock 2C (Markham)",
        healthStatus: "Sick",
        vaccinationRecords: [],
        medicalTreatments: [
          { date: "2026-05-20", description: "Infectious bovine treatment", medication: "Oxytetracycline", cost: 120 }
        ],
        breedingHistory: [],
        purchasePrice: 1100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "live_3",
        orgId,
        rfidTag: "RF-401-2094-P",
        qrTag: "QR-ATH-003",
        breed: "Large White Cross",
        category: "Pigs",
        sex: "Female",
        birthDate: "2025-01-10",
        weight: 95,
        farmId: "farm_2",
        paddock: "Piggery Complex B",
        healthStatus: "Healthy",
        vaccinationRecords: [
          { date: "2025-04-12", vaccineName: "Mycoplasmal Pneumonia", staffId: "staff_1" }
        ],
        medicalTreatments: [],
        breedingHistory: [],
        purchasePrice: 350,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    for (const l of demoLivestock) {
      await setDoc(doc(db, "livestock", l.id), l);
    }

    // 4. Add Maintenance Tasks
    const demoMaint: MaintenanceTask[] = [
      {
        id: "maint_1",
        orgId,
        assetId: "asset_3",
        date: "2026-05-25",
        technician: "Rabaul Diesel Services",
        description: "Diagnose cylinder pressure leak, replace seals.",
        cost: 850,
        status: "In Progress",
        createdAt: new Date().toISOString()
      }
    ];

    for (const m of demoMaint) {
      await setDoc(doc(db, "maintenance", m.id), m);
    }

    // 5. Add Audit Logs
    const demoLogs: AuditLog[] = [
      {
        id: "act_1",
        orgId,
        userId: profile?.id || "admin_1",
        userName: currentUserName,
        action: "Injected Demo Data",
        details: "Loaded Markham Station, Wahgi Estate and cacao profiles.",
        timestamp: new Date().toISOString()
      }
    ];

    for (const log of demoLogs) {
      await setDoc(doc(db, "activities", log.id), log);
    }
  };

  const loginLocalGuest = async (fullName = "PNG Guest Officer", orgName = "Morobe Highlands Co-op") => {
    setIsGuestSession(true);
    localStorage.setItem("agritrack_guest_session", "true");
    
    const mockUser = { uid: "local-guest", email: "guest@agritrack.org.pg", displayName: fullName };
    setUser(mockUser as any);
    
    const mockProfile: UserProfile = {
      id: "local-guest",
      name: fullName,
      email: "guest@agritrack.org.pg",
      orgId: "local-demo-org",
      role: "Admin",
      createdAt: new Date().toISOString()
    };
    setProfile(mockProfile);
    localStorage.setItem("agritrack_guest_profile", JSON.stringify(mockProfile));

    const mockOrg: Organization = {
      id: "local-demo-org",
      name: orgName,
      createdAt: new Date().toISOString()
    };
    setOrganization(mockOrg);
    localStorage.setItem("agritrack_guest_org", JSON.stringify(mockOrg));

    const demoFarmsList: Farm[] = [
      {
        id: "farm_1",
        orgId: "local-demo-org",
        name: "Markham Cattle Station",
        province: "Morobe",
        district: "Huon Gulf",
        latitude: -6.5513,
        longitude: 146.5878,
        size: 450,
        owner: fullName,
        type: "Livestock",
        createdAt: new Date().toISOString()
      },
      {
        id: "farm_2",
        orgId: "local-demo-org",
        name: "Wahgi Coffee & Tea Estate",
        province: "Western Highlands",
        district: "Anglimp-South Wahgi",
        latitude: -5.8778,
        longitude: 144.4025,
        size: 320,
        owner: fullName,
        type: "Mixed Farming",
        createdAt: new Date().toISOString()
      },
      {
        id: "farm_3",
        orgId: "local-demo-org",
        name: "Kokopo Cocoa Plantation",
        province: "East New Britain",
        district: "Kokopo",
        latitude: -4.3414,
        longitude: 152.2713,
        size: 180,
        owner: fullName,
        type: "Agriculture",
        createdAt: new Date().toISOString()
      }
    ];
    setFarms(demoFarmsList);
    localStorage.setItem("agritrack_guest_farms", JSON.stringify(demoFarmsList));

    const demoAssetsList: Asset[] = [
      {
        id: "asset_1",
        orgId: "local-demo-org",
        name: "John Deere 5075E Tractor",
        category: "Machinery",
        serialNumber: "JD75E-8401AA",
        purchaseDate: "2024-03-12",
        purchaseCost: 45000,
        currentValue: 38000,
        assignedFarmId: "farm_1",
        assignedStaffId: "local-guest",
        status: "Active",
        condition: "Good",
        lastServiceDate: "2026-02-10",
        nextServiceDate: "2026-08-10",
        notes: "Heavy use in paddock 2 for grass mowing.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "asset_2",
        orgId: "local-demo-org",
        name: "Solar Well Pump & Storage System",
        category: "Solar Systems",
        serialNumber: "SLP-9488-W",
        purchaseDate: "2025-01-20",
        purchaseCost: 15000,
        currentValue: 14200,
        assignedFarmId: "farm_1",
        assignedStaffId: "local-guest",
        status: "Active",
        condition: "Excellent",
        lastServiceDate: "2026-04-15",
        nextServiceDate: "2026-10-15",
        notes: "Powers water distribution for pastures.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "asset_3",
        orgId: "local-demo-org",
        name: "Kubota Rough Terrain Ute",
        category: "Vehicles",
        serialNumber: "KB-RTX-2041",
        purchaseDate: "2023-11-05",
        purchaseCost: 22000,
        currentValue: 15400,
        assignedFarmId: "farm_2",
        assignedStaffId: "staff_1",
        status: "Maintenance",
        condition: "Fair",
        lastServiceDate: "2026-05-01",
        nextServiceDate: "2026-05-30",
        notes: "Requires cylinder block checks.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    setAssets(demoAssetsList);
    localStorage.setItem("agritrack_guest_assets", JSON.stringify(demoAssetsList));

    const demoLivestockList: Livestock[] = [
      {
        id: "live_1",
        orgId: "local-demo-org",
        rfidTag: "RF-982-1049-C",
        qrTag: "QR-ATH-001",
        breed: "Brahman Cross",
        category: "Cattle",
        sex: "Male",
        birthDate: "2024-05-15",
        weight: 420,
        farmId: "farm_1",
        paddock: "Paddock 4B (Markham)",
        healthStatus: "Healthy",
        vaccinationRecords: [
          { date: "2025-06-12", vaccineName: "Anthrax Vaccine", staffId: "local-guest", notes: "Annual coverage." }
        ],
        medicalTreatments: [],
        breedingHistory: [],
        purchasePrice: 1200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "live_2",
        orgId: "local-demo-org",
        rfidTag: "RF-982-1052-C",
        qrTag: "QR-ATH-002",
        breed: "Brahman Heifer",
        category: "Cattle",
        sex: "Female",
        birthDate: "2024-08-22",
        weight: 380,
        farmId: "farm_1",
        paddock: "Paddock 2C (Markham)",
        healthStatus: "Sick",
        vaccinationRecords: [],
        medicalTreatments: [
          { date: "2026-05-20", description: "Infectious bovine treatment", medication: "Oxytetracycline", cost: 120 }
        ],
        breedingHistory: [],
        purchasePrice: 1100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "live_3",
        orgId: "local-demo-org",
        rfidTag: "RF-401-2094-P",
        qrTag: "QR-ATH-003",
        breed: "Large White Cross",
        category: "Pigs",
        sex: "Female",
        birthDate: "2025-01-10",
        weight: 95,
        farmId: "farm_2",
        paddock: "Piggery Complex B",
        healthStatus: "Healthy",
        vaccinationRecords: [
          { date: "2025-04-12", vaccineName: "Mycoplasmal Pneumonia", staffId: "staff_1" }
        ],
        medicalTreatments: [],
        breedingHistory: [],
        purchasePrice: 350,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    setLivestock(demoLivestockList);
    localStorage.setItem("agritrack_guest_livestock", JSON.stringify(demoLivestockList));

    const demoMaintList: MaintenanceTask[] = [
      {
        id: "maint_1",
        orgId: "local-demo-org",
        assetId: "asset_3",
        date: "2026-05-25",
        technician: "Rabaul Diesel Services",
        description: "Diagnose cylinder pressure leak, replace seals.",
        cost: 850,
        status: "In Progress",
        createdAt: new Date().toISOString()
      }
    ];
    setMaintenance(demoMaintList);
    localStorage.setItem("agritrack_guest_maintenance", JSON.stringify(demoMaintList));

    const demoLogsList: AuditLog[] = [
      {
        id: "act_1",
        orgId: "local-demo-org",
        userId: "local-guest",
        userName: fullName,
        action: "Injected Demo Data",
        details: "Loaded Markham Station, Wahgi Estate and cacao profiles locally.",
        timestamp: new Date().toISOString()
      }
    ];
    setAuditLogs(demoLogsList);
    localStorage.setItem("agritrack_guest_audit_logs", JSON.stringify(demoLogsList));

    const demoUsersList: UserProfile[] = [mockProfile];
    setOrgUsers(demoUsersList);
    localStorage.setItem("agritrack_guest_users", JSON.stringify(demoUsersList));
  };

  return (
    <AppContext.Provider value={{
      user,
      profile,
      organization,
      farms,
      assets,
      livestock,
      maintenance,
      inspections,
      auditLogs,
      orgUsers,
      notifications,
      loading,
      isOnline,
      loginEmail,
      signupEmail,
      loginGoogle,
      logout,
      setupProfile,
      loginLocalGuest,
      isGuestSession,
      addFarm,
      addAsset,
      updateAsset,
      addLivestock,
      updateLivestock,
      addMaintenance,
      updateMaintenance,
      addInspection,
      logActivity,
      addDemoData,
      markNotificationRead
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return context;
};
