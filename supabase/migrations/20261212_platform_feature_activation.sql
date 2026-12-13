insert into public.platform_features(feature,enabled) values ('public_registration',false) on conflict(feature) do update set enabled=false;
update public.platform_features set enabled=true where feature='teacher_cloud';
