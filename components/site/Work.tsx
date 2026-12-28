import { LiveDemos } from "@/components/demos/LiveDemos";
import { Garage } from "@/components/scene/Garage";
import { SampleA } from "@/components/samples/CollectionA";
import { SampleB } from "@/components/samples/CollectionB";
import { SampleC } from "@/components/samples/CollectionC";
import { CommerceDemo } from "./CommerceDemo";
import { Portfolio } from "./Portfolio";

export function Work() {
  return (
    <section id="work" aria-label="Selected work">
      <LiveDemos />
      <Portfolio samples={[
        <SampleA index={0} key="venn"/>, <SampleB index={1} key="volt"/>,
        <SampleB index={0} key="orlo"/>, <SampleB index={2} key="traxa"/>,
        <SampleA index={1} key="waypeak"/>, <SampleA index={2} key="ostra"/>,
        <SampleB index={3} key="form"/>, <SampleC index={0} key="forna"/>,
        <SampleA index={3} key="metriclane"/>, <SampleC index={1} key="tempo"/>,
        <SampleC index={2} key="mallow"/>, <SampleC index={3} key="horizon"/>,
      ]}/>
      <div className="wrap demo-intro">
        <p className="eyebrow">Web &amp; mobile</p>
        <h2 className="section-title">Interactive <em>showroom.</em></h2>
      </div>
      <Garage />
      <CommerceDemo />
    </section>
  );
}
