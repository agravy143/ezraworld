/* Each entry teaches a distinct fact, then asks a question. First answer only.
   Older rewards are grandfathered, never taken back. */
(()=>{"use strict";
const extra={
ladybug:[
["Ladybugs have six legs.","How many legs has a ladybug?","Six","Eight","Four"],
["Ladybugs hatch from eggs.","Where does a young ladybug begin?","Inside an egg","Inside a flower","Inside a rock"],
["Many ladybugs have bright colours that warn predators.","Why might bright colours keep a ladybug safer?","They warn predators","They turn it into a bee","They make it invisible"],
["A ladybug unfolds thin flying wings from under hard covers.","What protects the delicate flying wings?","Hard wing covers","Its antennae","Its feet"]],
butterfly:[
["A butterfly drinks nectar through a long coiled mouthpart called a proboscis.","What does it uncoil to sip nectar?","Proboscis","Antenna","Claw"],
["A butterfly has six legs.","How many legs does an adult butterfly have?","Six","Four","Eight"],
["Butterfly wings are covered in tiny scales.","What covers a butterfly's wings?","Tiny scales","Fur","Bark"],
["Monarchs need milkweed to lay eggs where caterpillars can eat.","What would help monarchs raise young?","Plant milkweed","Remove all plants","Fill a pond with salt"]],
bee:[
["Honeybees have six legs.","How many legs has a honeybee?","Six","Eight","Two"],
["Honeybees live together in colonies.","Where do honeybees work together?","A colony","A fish school","A bird flock"],
["Worker honeybees use wax to build honeycomb.","What are honeycomb cells made from?","Wax","Stone","Paper"],
["A bee can carry pollen on its hairy body.","How does pollen travel to another flower?","It sticks to a bee","It becomes a rock","It flies on its own wings"]],
grasshopper:[
["Grasshoppers eat leaves and grasses.","What food is a grasshopper likely to eat?","Grass","Fish","Milk"],
["Grasshoppers use antennae to sense their surroundings.","What helps a grasshopper sense nearby things?","Antennae","Feathers","Hooves"],
["A young grasshopper sheds its outer covering as it grows.","What must it do to grow bigger?","Shed its outer covering","Grow a shell like a snail","Grow fur"],
["A grasshopper's green colour can blend into grass.","Why might a green grasshopper be hard to see?","It blends with grass","It makes its own fog","It has no body"]],
dragonfly:[
["Young dragonflies live in water before growing wings.","Where does a dragonfly nymph live?","Water","Tree leaves","Dry sand"],
["Dragonflies have large compound eyes.","What helps a dragonfly spot moving insects?","Large eyes","A long tail","Its feet"],
["Dragonflies catch mosquitoes and other insects.","What is food for a dragonfly?","Mosquitoes","Acorns","Grass"],
["A dragonfly can move its two pairs of wings independently.","How does this help it hunt?","It can change direction in flight","It can dig deep holes","It can swim like a trout"]],
ant:[
["Carpenter ants make tunnels in wood, but do not eat the wood.","What do carpenter ants make in wood?","Tunnels","Honey","Leaves"],
["Ants leave scent trails to guide nestmates.","How can other ants find food an ant discovered?","Follow its scent trail","Read a map","Follow feathers"],
["Ants have six legs and an exoskeleton.","Which covering protects an ant's body?","Exoskeleton","Fur","Feathers"],
["A queen ant lays eggs that become new ants.","What does a queen ant do?","Lays eggs","Makes milk","Grows leaves"]],
fawn:[
["White-tailed deer eat shoots, leaves and other plants.","What does a deer eat?","Leaves","Fish","Beetles"],
["A deer can raise its white tail as a warning.","What might a raised white tail signal?","Danger nearby","Time to swim","Time to hatch"],
["A fawn often rests hidden while its mother feeds.","What is the safest way to watch a resting fawn?","Stay far away","Pick it up","Chase it"],
["Deer have hooves with two main toes.","Which feet help a deer run on land?","Split hooves","Flippers","Webbed bird feet"]],
rabbit:[
["Rabbits have continuously growing front teeth.","Why do rabbits need to chew fibrous plants?","To wear down their teeth","To grow wings","To build a shell"],
["Rabbits use powerful hind legs to hop.","Which legs propel a rabbit forward?","Hind legs","No legs","Front wings"],
["Rabbits are mammals and feed milk to their young.","What do newborn rabbits drink?","Milk","Sea water","Nectar"],
["A rabbit may freeze when it senses danger.","Why might a rabbit stay still?","To avoid being noticed","To hatch an egg","To change its colour instantly"]],
cardinal:[
["Male northern cardinals are usually bright red; females are mostly tan.","Which is generally brighter red?","Male cardinal","Female rabbit","Newborn deer"],
["Cardinals build nests in shrubs or trees.","Where might a cardinal raise its chicks?","A shrub nest","A burrow underwater","A cave floor"],
["Cardinals are birds with feathers.","What covers a cardinal's body?","Feathers","Scales","Wool"],
["Cardinals stay in many places year-round instead of migrating far.","What can help them in winter?","Seeds and shelter","Removing shrubs","Frozen saltwater"]],
trout:[
["Rainbow trout are freshwater fish in many lakes and rivers.","Which habitat suits a rainbow trout?","A cool river","A desert dune","A tree canopy"],
["Trout use their tail to propel themselves.","What pushes a trout forward?","Tail fin","Gills","Eyes"],
["Trout have a lateral line that senses movement in water.","How can trout detect vibrations nearby?","Their lateral line","Their feathers","Their antennae"],
["Warmer water usually holds less dissolved oxygen.","Why can overheated streams be difficult for trout?","Less oxygen may be available","Water becomes air","Their fins become feathers"]],
duck:[
["Duck feathers repel water partly because of oil and feather structure.","Why does a duck preen its feathers?","To care for its feathers","To sharpen its teeth","To shed its shell"],
["Ducklings follow their mother and eat small plants and insects.","What might a duckling eat?","Small insects","Metal","Wool"],
["Ducks are birds that lay eggs.","What does a duckling hatch from?","An egg","A burrow","A leaf"],
["Webbed feet act like paddles when ducks swim.","What would help a duck move through water?","Pushing water with its feet","Flapping its bill","Holding its breath forever"]],
chick:[
["Chicks need warmth until they grow enough feathers.","What helps a newly hatched chick stay warm?","A warm safe shelter","Cold rain","An ice bath"],
["Chickens use their beaks to peck food.","How does a chick pick up a small grain?","With its beak","With its wing","With its tail"],
["Chicks have two legs and two wings.","How many legs does a chick have?","Two","Four","Six"],
["Chickens scratch the ground to search for food.","Why might a chicken scratch soil?","To find seeds and insects","To make honey","To catch fish underwater"]],
trex:[
["Tyrannosaurus rex walked on two powerful hind legs.","How many legs supported T. rex when walking?","Two","Four","Six"],
["T. rex lived in the Late Cretaceous.","Which time period included T. rex?","Late Cretaceous","Ice Age","Modern day"],
["T. rex had very small arms compared with its body.","Which body part was comparatively tiny?","Arms","Head","Hind legs"],
["Fossil teeth and bite marks help scientists infer diet.","Which evidence would suggest a T. rex fed on meat?","Bite marks on fossil bone","A leaf colour","An empty nest"]],
trike:[
["Triceratops walked on four legs.","How many legs supported a Triceratops?","Four","Two","Eight"],
["Triceratops had a beak for cropping vegetation.","What helped it bite off plants?","Beak","Tail","Horns alone"],
["Triceratops lived near the end of the Cretaceous.","Which dinosaur lived at a similar time?","T. rex","Stegosaurus","Brachiosaurus"],
["A Triceratops skull had a large frill made of bone.","Which fossil would preserve the shape of the frill?","Skull","Footprint","Tail vertebra"]],
stego:[
["Stegosaurus walked on four legs and ate plants.","Which food would Stegosaurus seek?","Plants","Large mammals","Fish"],
["Stegosaurus lived in the Jurassic.","When did Stegosaurus live?","Jurassic","Modern time","Ice Age"],
["Its back plates were bony structures in its skin.","Where were its large plates?","Along its back","Inside its mouth","Under its feet"],
["Footprints preserve clues about how dinosaurs walked.","Which evidence tells scientists how a Stegosaurus moved?","A trackway of footprints","A modern bird nest","A cloud"]],
brachio:[
["Brachiosaurus was a huge plant-eating sauropod.","What kind of food did Brachiosaurus eat?","Vegetation","Large fish","Other dinosaurs"],
["Brachiosaurus had longer front legs than hind legs.","Which legs were especially long?","Front legs","Hind legs","Neither"],
["Brachiosaurus lived in the Jurassic.","Which era includes Brachiosaurus?","Jurassic","Modern day","Ice Age"],
["Sauropods laid eggs despite their huge size.","How did young sauropods begin life?","Hatching from eggs","Drinking milk","Growing on plants"]],
para:[
["Parasaurolophus was a duck-billed dinosaur.","What shape was its mouth often compared with?","Duck bill","Eagle talon","Lion paw"],
["Parasaurolophus could walk on two or four legs.","Which ways could it move?","On two or four legs","Only by flying","Only by swimming"],
["Its teeth ground plant material.","Which food did its teeth help process?","Leaves and other plants","Metal","Large bones"],
["The crest contained hollow passages that scientists study.","Which evidence helps test how the crest sounded?","The shape of its hollow tubes","Its footprint alone","Its tail length alone"]],
ankylo:[
["Ankylosaurus walked close to the ground on four legs.","Where was its body held?","Close to the ground","High in trees","In the sea"],
["Ankylosaurus ate plants.","Which food did Ankylosaurus eat?","Plants","Fish","Insects only"],
["Bony plates in the skin are called osteoderms.","What made its armor strong?","Bony plates","Soft feathers","Wool"],
["Ankylosaurus had a broad body and a clubbed tail.","Which combination helped defend it?","Armor and tail club","Wings and feathers","Fins and gills"]],
chomper:[
["Chomper is a toy, not a real fossil.","Which object could a scientist study to learn about real dinosaurs?","A fossil","A toy's tag","A plastic cup"],
["Birds are living descendants of theropod dinosaurs.","Which animal is a living dinosaur descendant?","Chicken","Rabbit","Turtle"],
["Most non-bird dinosaurs disappeared about 66 million years ago.","Which came later?","People","T. rex","Triceratops"],
["Fossils can be bones, teeth or footprints.","Which could be a trace fossil?","A preserved footprint","A fresh leaf","A new shoe"],
["Paleontologists study ancient life from evidence.","What does a paleontologist study?","Fossils","Traffic lights","Weather forecasts"]],
galaxy:[
["The Sun is the star nearest Earth.","Which star is nearest to us?","The Sun","Polaris","Sirius"],
["Earth orbits the Sun.","What does Earth travel around?","The Sun","The Moon only","A tree"],
["Stars make their own light.","Which object makes its own light?","A star","The Moon","A pebble"],
["The Moon reflects sunlight.","Why can we see the Moon?","It reflects sunlight","It burns like a star","It has streetlights"],
["Dinosaurs lived on Earth, not in space.","Where did real dinosaurs live?","Earth","The Sun","A distant star"]],
calf:[
["A calf is a young cow.","What is a baby cow called?","Calf","Kid","Lamb"],
["Cattle have four stomach compartments that help digest plants.","What food is their digestive system adapted for?","Plants","Fish","Meat"],
["Calves have two main toes on each hoof.","What covers their feet?","Hooves","Flippers","Webs"],
["A healthy calf needs clean water, feed and care.","Which is important for a growing calf?","Clean water and suitable feed","Only sweets","No water"]],
piglet:[
["Piglets drink milk from their mother.","What does a newborn piglet drink?","Milk","Nectar","Saltwater"],
["Pigs are omnivores: they can eat plant and animal foods.","What does omnivore mean?","Eats plant and animal foods","Eats only rocks","Eats only grass"],
["Pigs wallow in mud to cool down and protect their skin.","Why might a pig lie in mud?","To cool down","To learn to fly","To make milk"],
["Pigs have an excellent sense of smell.","Which sense helps them find hidden food?","Smell","Sight of distant stars","Hearing underwater"]],
lamb:[
["A lamb is a young sheep.","What is a young sheep called?","Lamb","Calf","Chick"],
["Sheep are herbivores.","What does a sheep eat?","Grass and other plants","Fish","Meat"],
["Sheep live together in flocks.","What is a group of sheep called?","Flock","School","Colony"],
["A sheep is shorn to remove wool.","What does shearing remove?","Wool","Hooves","Horns"]],
kid:[
["A kid is a young goat.","What is a young goat called?","Kid","Lamb","Foal"],
["Goats eat leaves, twigs and grasses.","Which food can goats browse?","Leaves","Fish","Stones"],
["Goats are mammals that nurse their young.","What does a newborn kid drink?","Milk","Pond water only","Juice"],
["Goats have pupils shaped like horizontal rectangles.","How does their wide field of view help?","They can see danger to the sides","They can breathe underwater","They can fly"]],
bass:[
["Largemouth bass live in freshwater.","Which water suits a largemouth bass?","A freshwater lake","An ocean reef","A bathtub of soap"],
["Bass often hide near plants or logs to ambush prey.","Why might a bass stay near a log?","To hide and catch prey","To climb the log","To build a nest in a tree"],
["Bass breathe through gills.","What helps a bass take oxygen from water?","Gills","Fur","Lungs like ours"],
["Bass eggs are guarded in nests by males.","What might a male bass protect?","Eggs in a nest","A chick in a tree","Milk"]],
bluegill:[
["Bluegill live in freshwater ponds and lakes.","Where can you find bluegill?","A pond","A desert","An ocean trench"],
["Bluegill use fins to stay balanced.","Which body parts help it steer?","Fins","Hooves","Wings"],
["Bluegill lay eggs in shallow nests.","Where might their eggs be?","Shallow water","A tree hollow","Dry sand"],
["Bluegill are prey for larger fish such as bass.","What might eat a bluegill?","Largemouth bass","A grasshopper","A rabbit"]],
snappingturtle:[
["Snapping turtles breathe air even when they swim.","What must a snapping turtle come up for?","Air","Feathers","Nectar"],
["Turtles are egg-laying reptiles.","Where does a young snapping turtle begin?","Inside an egg","Inside a fruit","Inside a flower"],
["Snapping turtles have strong jaws and can defend themselves.","What should you do near a wild snapping turtle?","Watch from a distance","Touch its mouth","Pick it up"],
["Snapping turtles live in freshwater habitats.","Which habitat suits a snapping turtle?","A pond or river","A dry ocean reef","A treetop"]],
beaver:[
["Beavers have large front teeth for gnawing wood.","What helps a beaver cut sticks?","Front teeth","Tail","Webbed feet"],
["Beavers have webbed hind feet.","Why are webbed feet useful?","For swimming","For flying","For climbing cliffs"],
["Beavers eat bark, leaves and other plants.","What can a beaver eat?","Bark and leaves","Fish only","Sand"],
["Beaver ponds can create habitat for amphibians and birds.","What might a beaver dam increase?","Wetland habitat","Desert sand","Ocean salt"]],
eagle:[
["Bald eagles build large nests in tall trees.","Where might an eagle raise its young?","A tall tree nest","Underwater","Inside a flower"],
["Adult bald eagles have white heads.","What colour is an adult bald eagle's head?","White","Green","Purple"],
["Bald eagles often eat fish.","Which prey is common for bald eagles?","Fish","Grass","Bark"],
["Eagles soar using rising warm air.","How can rising warm air help an eagle?","It can stay aloft with less flapping","It can breathe underwater","It can grow extra wings"]],
owl:[
["Many owls are active at night.","When do many owls hunt?","At night","Only noon","Only winter"],
["Owls swallow small prey and later cough up pellets of indigestible parts.","What might be in an owl pellet?","Bones and fur","Leaves only","Milk"],
["Owls have forward-facing eyes that help judge distance.","What helps an owl judge how far away prey is?","Forward-facing eyes","Tail feathers","Webbed feet"],
["Owls eat rodents and other animals.","Which food could an owl hunt?","A mouse","A pine cone","A rock"]],
hummingbird:[
["Hummingbirds can hover in place.","What can a hummingbird do while feeding?","Hover","Dig a large burrow","Walk underwater"],
["Hummingbirds also eat small insects for nutrients.","What food gives them protein?","Small insects","Pebbles","Bark"],
["A hummingbird's heart beats quickly during flight.","Why does hovering require lots of food energy?","Its muscles work hard","It sleeps while flying","It has no wings"],
["Hummingbirds may pollinate flowers while drinking nectar.","What can happen as a hummingbird visits flowers?","It moves pollen","It turns flowers into rocks","It stops seeds growing"]],
turkey:[
["Wild turkeys can fly short distances and roost in trees.","Where might a wild turkey roost at night?","A tree","Underwater","A cave under ice"],
["Turkeys scratch leaves to find seeds and insects.","What might a turkey find under leaves?","Insects and seeds","Seaweed","Metal"],
["Young turkeys are called poults.","What is a young turkey called?","Poult","Calf","Fawn"],
["Turkeys are birds with feathers.","What covers a turkey's body?","Feathers","Fur","Scales only"]],
dolphin:[
["Dolphins live in groups called pods.","What is a group of dolphins called?","Pod","Flock","Herd of cattle"],
["A dolphin breathes through a blowhole.","Where does a dolphin breathe?","Blowhole","Gills","Flippers"],
["Dolphins use echolocation to find prey.","What returns to a dolphin after a click hits an object?","An echo","A feather","A flash of lightning"],
["Dolphin calves drink milk from their mothers.","What makes dolphins mammals?","They nurse young with milk","They lay fish eggs","They have gills"]],
seaturtle:[
["Sea turtles have lungs and must surface for air.","What must a sea turtle do to breathe?","Surface for air","Open gills","Eat algae"],
["Sea turtle hatchlings head toward the ocean.","Where do hatchlings usually go after leaving a nest?","The ocean","A tree","A mountain"],
["Sea turtles can mistake plastic bags for food.","What helps protect sea turtles?","Keep plastic out of the ocean","Throw bags into water","Leave fishing line"],
["Sea turtles have flippers adapted for swimming.","Which structure helps a sea turtle move in water?","Flippers","Hooves","Wings"]],
clownfish:[
["Clownfish are marine fish.","Which habitat suits clownfish?","A saltwater reef","A freshwater stream","Dry grass"],
["Anemones have stinging tentacles.","What protects an anemone from many other fish?","Stinging tentacles","Feathers","Hooves"],
["Clownfish have protective mucus that helps prevent stings from their host.","Why can clownfish live near their host's tentacles?","Protective mucus helps them","They have armour like a turtle","They have no skin"],
["Clownfish lay eggs near their host anemone.","Where might their eggs be laid?","On a surface near the anemone","A bird nest","A desert dune"]],
manta:[
["Manta rays have skeletons made of cartilage.","What are manta ray skeletons mainly made of?","Cartilage","Wood","Feathers"],
["Manta rays are fish and use gills.","How does a manta ray breathe?","With gills","With a blowhole","With a beak"],
["Manta rays have broad flat bodies and winglike fins.","What helps a manta ray glide?","Wide fins","Hooves","Claws"],
["Mantas use lobes near their mouth to guide water and food.","What do those lobes help guide?","Water and plankton","Air into lungs","Leaves into a nest"]],
fennec:[
["Fennec foxes have thick fur on their feet that helps protect them on hot sand.","Which body part has insulating fur?","Feet","Beak","Fins"],
["Fennec foxes dig burrows in sand.","Where might a fennec fox shelter?","A burrow","A coral reef","A bird nest"],
["Fennec foxes eat insects, small animals and some plants.","What might a fennec fox eat?","A beetle","A boulder","Saltwater"],
["Fennec foxes are mostly active at night.","Why does nighttime activity help in a desert?","Temperatures are often cooler","The sun is hotter","Sand turns into snow"]],
tortoise:[
["Desert tortoises are reptiles with lungs.","What do desert tortoises breathe?","Air","Sand","Water through gills"],
["Desert tortoises eat desert plants.","Which food may a desert tortoise eat?","Wildflowers and grasses","Large fish","Bird eggs only"],
["Tortoise shells are part of their skeleton.","Can a tortoise leave its shell?","No","Yes like a hermit crab","Only at night"],
["Desert tortoises conserve water in dry habitats.","Which change would make life harder for them?","Loss of shelter and plants","More native plants","A safe burrow"]],
roadrunner:[
["Greater roadrunners are birds with feathers.","What kind of animal is a roadrunner?","Bird","Lizard","Mammal"],
["Roadrunners eat insects, lizards and other small animals.","Which prey might a roadrunner catch?","A lizard","A whale","A tree"],
["Roadrunners use their tails for balance.","What helps a roadrunner balance while running?","Long tail","Gills","Hooves"],
["Roadrunners can raise their feathers and warm themselves in morning sun.","Why might they bask?","To warm up","To grow scales","To breathe water"]],
lizard:[
["Collared lizards have scales.","What covers their skin?","Scales","Feathers","Fur"],
["Collared lizards eat insects and small animals.","Which prey could a collared lizard catch?","A grasshopper","A cow","A pine tree"],
["Collared lizards lay eggs.","How does a young collared lizard begin life?","Hatches from an egg","Grows from a seed","Nurses from a mother"],
["Lizards can move into shade when hot.","What helps a lizard avoid overheating?","Move into shade","Stay on the hottest rock","Stop breathing"]],
macaw:[
["Macaws are parrots with strong beaks.","What can a macaw crack open?","A nut","A steel beam","A river"],
["Macaws use two toes forward and two back to grasp branches.","Why is this foot shape useful?","Gripping branches","Swimming like ducks","Digging deep tunnels"],
["Macaws often nest in tree cavities.","Where might a macaw raise chicks?","A hollow tree","An ocean cave","A prairie burrow"],
["Macaws are social and often call to flockmates.","What can loud calls help a macaw do?","Communicate with other macaws","Breathe underwater","Grow feathers instantly"]],
sloth:[
["Sloths are mammals and nurse their young.","What do baby sloths drink?","Milk","Nectar","Sea water"],
["Many sloths eat leaves.","What food is common for sloths?","Leaves","Fish","Large bones"],
["Sloths have a slow metabolism.","Why can they survive on a diet of leaves?","Their bodies use energy slowly","They never need food","They make their own sunlight"],
["Sloths spend much of their lives in trees.","Which habitat change would make climbing between trees harder?","Forest clearing","Growing more trees","Protecting forest"]],
frog:[
["Many tree frogs lay eggs near or in water.","Where might frog eggs be found?","Near water","Inside rocks","On dry metal"],
["Many young frogs are tadpoles with tails.","What is a young frog often called?","Tadpole","Chick","Calf"],
["Frogs have permeable skin that can lose moisture.","Why do many frogs need moist habitats?","To avoid drying out","To grow feathers","To make salt"],
["Sticky toe pads help tree frogs grasp leaves.","What does a tree frog use to climb?","Toe pads","Hooves","Flippers"]],
jaguar:[
["Jaguars are cats that hunt other animals.","What kind of animal is a jaguar?","Cat","Bird","Reptile"],
["Jaguars use powerful jaws to capture prey.","What helps a jaguar bite?","Strong jaws","Tail spots","Ear fur"],
["Jaguars live in forests and other habitats in the Americas.","Where can wild jaguars be found?","The Americas","Antarctica","The Moon"],
["Large connected habitats allow jaguars to find prey and mates.","What helps protect wild jaguars?","Connected wildlife habitat","Removing all forest","Keeping them as pets"]],
pteranodon:[
["Pteranodon flew with wings made of stretched skin.","What made its wings different from bird wings?","They were skin membranes","They were entirely feathers","They were made of rocks"],
["Pteranodon lived during the Cretaceous.","When did Pteranodon live?","Cretaceous","Ice Age","Now"],
["Pteranodon probably caught fish.","Which prey was likely important?","Fish","Large deer","Acorns"],
["Pteranodon had a prominent head crest.","What feature was on its skull?","Crest","Antlers","Trunk"]],
spinosaurus:[
["Spinosaurus had tall spines along its back.","What formed its distinctive back structure?","Tall spines","Feathers only","A turtle shell"],
["Spinosaurus lived in Cretaceous North Africa.","Where have its fossils been found?","North Africa","Antarctica only","Modern Missouri only"],
["Scientists debate how Spinosaurus moved and hunted in water.","What should scientists do with new fossil evidence?","Test and update their ideas","Ignore it","Pretend they know everything"],
["Spinosaurus was a theropod dinosaur.","Which group did it belong to?","Theropods","Mammals","Amphibians"]],
velociraptor:[
["Real Velociraptor was much smaller than many movie versions.","Which comparison is closer to its size?","A large turkey-sized animal","A huge building","A whale"],
["Velociraptor lived in the Late Cretaceous in Asia.","Where have its fossils been found?","Asia","The Moon","Modern oceans"],
["Velociraptor was a carnivorous theropod.","What did it eat?","Other animals","Grass only","Nectar"],
["Bird-like features in dinosaur fossils help scientists study evolution.","Which feature links Velociraptor to birds?","Feathers","Gills","Hooves"]],
plesiosaur:[
["Plesiosaurs lived in ancient seas.","Where did plesiosaurs live?","Seas","Dry deserts","Trees"],
["Plesiosaurs used four flippers.","How did they move through water?","With four flippers","By walking on hooves","By flying"],
["Plesiosaurs ate fish and other marine prey.","Which food could a plesiosaur catch?","Fish","Grass","Pine cones"],
["Plesiosaurs were reptiles, not dinosaurs.","Which group did they belong to?","Marine reptiles","Mammals","Insects"]],
"city-solar":[
["Solar panels produce less electricity when shaded.","What helps a solar panel work well?","Direct sunlight","A thick blanket","A dark cupboard"],
["Batteries can store electricity for later use.","What can store electricity from a solar panel?","A battery","A paper bag","A glass of water"],
["Sunlight is renewable because the Sun keeps providing energy.","Which energy source is renewable?","Sunlight","Coal","Gasoline"],
["Using less electricity saves energy.","Which action saves electricity?","Turn off unused lights","Leave every light on","Open the refrigerator all day"],
["Solar panels convert light into electricity.","What kind of energy enters a solar panel?","Light","Sound","Wind only"],
["Solar panels work without burning fossil fuels during operation.","Which benefit does this provide?","Less pollution from burning fuel","More smoke","No need for sunlight"]],
"city-crossing":[
["A sidewalk separates walkers from moving vehicles.","Where should you walk beside a road?","On a sidewalk","In a traffic lane","Between moving cars"],
["Drivers may not see you even at a crossing.","What should you do with a grown-up before crossing?","Look and listen for traffic","Assume all cars stop","Run without looking"],
["Crosswalks mark places where people cross.","What markings help show where to cross?","Crosswalk lines","Roof tiles","Garden paths"],
["A bicycle helmet helps protect your head.","What should you wear when riding a bicycle?","A properly fitted helmet","A scarf over your eyes","No helmet"],
["A walking signal does not guarantee that every vehicle has stopped.","What is important even with a walk signal?","Check traffic with a grown-up","Close your eyes","Ignore turning cars"],
["A parked car can block a driver's view.","Where is it safer to begin crossing?","A clear designated crossing","From between parked cars","From behind a truck"]],
"city-recycling":[
["Recycling rules depend on your local program.","What should you do if unsure an item is recyclable?","Check local rules with an adult","Put anything in recycling","Throw it into a stream"],
["Reusing a container can reduce waste.","What is an example of reuse?","Use a jar again","Throw a jar away immediately","Break every jar"],
["Food and liquids can contaminate paper recycling.","Which cardboard is usually best for paper recycling?","Clean dry cardboard","Soaked greasy cardboard","Cardboard full of soup"],
["Composting can turn some food scraps into useful material.","What can be composted in many systems?","Fruit and vegetable scraps","Metal cans","Plastic bags"],
["Recycling can reduce the need for new raw materials.","What can recycled paper replace?","Some new paper material","Sunlight","Rain"],
["Batteries need special disposal in many places.","What should you do with a used battery?","Ask an adult about safe disposal","Put it in a river","Crush it"]],
"city-garden":[
["Leaves provide shade, which can cool pavement.","Where is pavement often cooler on a sunny day?","Under a tree","In direct sunlight","Next to a hot engine"],
["Flowers provide nectar and pollen for insects.","Which planting helps pollinators?","Varied native flowers","Bare concrete","Plastic flowers"],
["Roots help hold soil in place.","What can tree roots help reduce?","Soil erosion","Daylight","Air pressure"],
["Rain gardens can collect runoff and help it soak into soil.","What can a rain garden do?","Slow and absorb rainwater","Make roads hotter","Turn water into plastic"],
["Trees take in carbon dioxide during photosynthesis.","What do trees take in to make sugars?","Carbon dioxide","Plastic","Smoke only"],
["Connected green spaces give wildlife places to move.","Which design helps insects and birds travel?","Connected gardens and trees","Only isolated concrete","Removing every plant"]]
};
const INTRO="New discovery rule. Answer three different questions correctly to master a discovery. If you miss one, I will explain. Good try, listen to the other choices and try again. Your earned coins, animals and purchases stay. There is no timer.";
const M={intro:INTRO,extra};
function ensure(s){if(!s.mastery||typeof s.mastery!=="object")s.mastery={};return s;}
function record(s,id){ensure(s);let x=s.mastery[id];if(!x||typeof x!=="object")x=s.mastery[id]={attempts:{},correct:{},cycle:0};x.attempts=x.attempts||{};x.correct=x.correct||{};x.cycle=Number(x.cycle)||0;return x;}
function progress(s,id){return s.done?.[id]?3:Math.min(3,Object.keys(record(s,id).correct).length);}
function bank(a,bonus,hard){const output=[],add=(id,f,q,opts,c=0)=>{if(!f||!q||!opts?.length||output.some(v=>v.question===q))return;output.push({id,fact:f,question:q,answers:opts.map((text,i)=>({text,correct:i===c}))});};add("base",a[2],a[3],a[4],a[5]);if(bonus)add("bonus",bonus[0],bonus[1],bonus.slice(2));for(let i=0;i<(extra[a[0]]||[]).length;i++){let q=extra[a[0]][i];add("extra"+i,q[0],q[1],q.slice(2));}if(hard)add("hard",hard[0],hard[1],hard.slice(2));return output;}
function shuffle(q,cycle){let options=q.answers.map(x=>({...x}));for(let i=options.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}return {...q,options,cycle};}
function next(s,a,bonus,hard,skip){let r=record(s,a[0]),b=bank(a,bonus,hard);let n=progress(s,a[0]);let remaining=b.filter(q=>!r.correct[q.id]&&!(skip&&skip.has(q.id)));if(!remaining.length)remaining=n>=3?b:b.filter(q=>!r.correct[q.id]);if(!remaining.length)remaining=b;
let q=n>=3?remaining[Math.floor(Math.random()*remaining.length)]:remaining[Math.min(remaining.length-1,Math.floor(Math.random()*remaining.length))];return shuffle(q,r.cycle);}
function setFor(s,a,bonus,hard){let r=record(s,a[0]),b=bank(a,bonus,hard),n=progress(s,a[0]);if(n>=3||s.done?.[a[0]])return [next(s,a,bonus,hard)];
let remaining=b.filter(q=>!r.correct[q.id]);
const picked=[],used=new Set();
while(picked.length<Math.max(1,3-n)&&remaining.length){let i=Math.floor(Math.random()*remaining.length);let q=remaining.splice(i,1)[0];if(used.has(q.id))continue;used.add(q.id);picked.push(shuffle(q,r.cycle));}
return picked;}
function answer(s,id,q,correct){if(s.done?.[id])return {kind:"review",progress:3};let r=record(s,id);if(r.correct[q.id])return {kind:"recorded",progress:progress(s,id)};r.attempts[q.id]=correct?"correct":"missed";if(correct)r.correct[q.id]=true;else r.lastWrong=q.id;let p=progress(s,id);return {kind:p>=3?"mastered":correct?"correct":"missed",progress:p};}
Object.assign(M,{ensure,record,progress,bank,next,setFor,answer});window.EzraMastery=M;
})();
