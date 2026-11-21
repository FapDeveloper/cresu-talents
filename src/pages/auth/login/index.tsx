import { supabase } from '../../../utils/supabase';
import { useState, useEffect } from 'react';

export default function LoginPage() {
  type Profile = {
    Id: string;
    Profile_Name: string;
  }
  const [profiles, setProfiles] = useState<Profile[]>([]);
  
  async function getProfiles() {
    const { data ,error} = await supabase
      .from('Profile')
      .select('*');
    setProfiles(data || []);
    console.log(profiles, error);

  }

  useEffect(() => {
    getProfiles();
  }, []);
  return (
    <div className="">Login page
      {profiles && profiles.map((profile: Profile) => (
        <div key={profile.Id}>
          <p>{profile.Profile_Name}</p>
        </div>
      ))}
    </div>
  )
}