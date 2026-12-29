/* New world entries are appended. Original discovery IDs, unlocked indices and saved animals stay intact. */
(()=>{"use strict";const z=window.EzraWorldData.zones;
z[6].name="Tropical Island · Coral Coast";z[6].desc="Ocean ecosystems and coral reefs";
z[7].name="Frontier Canyon Island";z[7].desc="Desert wildlife, erosion and canyon habitats";z[7].rock="#bd7b54";z[7].sand="#d9ac79";z[7].grass="#b5a06c";z[7].tag="Red rocks, pines and river";z[7].preview="frontier-canyon-v17.png";
z.push({name:"Neon City Island",desc:"Energy, road safety, recycling and community",icon:"🏙️",tag:"City science",theme:"city",grass:"#638a81",sand:"#ada7a2",trail:"#9aa8ae",rock:"#7d8799",sky:"#b6c8df",sea:"#407d9b",atlas:"city-stations-v17.png",cols:2,rows:2,extent:[38,39],angle:0,coast:[.025,4,0],spawn:[0,25,0],peaks:[],paths:[[[0,25],[0,13],[0,0],[0,-13],[0,-22]],[[-18,9],[0,9],[18,9]],[[-18,-12],[0,-12],[18,-12]]],items:[
["city-solar","Solar station","Solar panels use sunlight to make electricity without burning fuel.","A sunny day makes which energy source especially useful?",["Solar panels","A gasoline engine","A coal furnace"],0,"lens",-14,9,0],
["city-crossing","Safe crossing","A red traffic light means stop. Look and listen before crossing with an adult.","What should you do when the walking signal is red?",["Wait safely","Run across","Close your eyes"],0,"lens",12,9,1],
["city-recycling","Recycling center","Clean cardboard can be recycled into new paper products.","Where should clean cardboard go?",["Paper recycling","The river","A road"],0,"lens",-14,-12,2],
["city-garden","City garden","Plants shade streets and provide shelter and food for insects.","Why do cities benefit from planting trees?",["They cool streets and shelter animals","They make more traffic","They remove every cloud"],0,"binos",13,-12,3]
],rides:[],horizon:[[-57,-62,9],[63,-72,10]]});
})();
