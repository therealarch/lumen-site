import { useState } from 'react';
import { Card, Stack, Text, Button, Flex, Box, Heading, Spinner } from '@sanity/ui';
import { DownloadIcon } from '@sanity/icons';
import { useClient } from 'sanity';
import seed from './seed.json';
import videos from './videos.json';

const IMG = /^image@(https?:\/\/.+)$/;

/** Walks a document, uploading every {_sanityAsset: "image@url"} and swapping it for a real reference. */
async function resolveAssets(node: any, client: any, cache: Map<string, string>): Promise<any> {
  if (Array.isArray(node)) return Promise.all(node.map((n) => resolveAssets(n, client, cache)));
  if (node && typeof node === 'object') {
    if (typeof node._sanityAsset === 'string') {
      const url = node._sanityAsset.match(IMG)![1];
      let id = cache.get(url);
      if (!id) {
        const blob = await (await fetch(url)).blob();
        const asset = await client.assets.upload('image', blob, { filename: url.split('/').pop() });
        id = asset._id;
        cache.set(url, id);
      }
      return { _type: 'reference', _ref: id };
    }
    const out: any = {};
    for (const [k, v] of Object.entries(node)) out[k] = await resolveAssets(v, client, cache);
    return out;
  }
  return node;
}

function LoadContent() {
  const client = useClient({ apiVersion: '2024-01-01' });
  const [state, setState] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const run = async () => {
    setState('running');
    try {
      const cache = new Map<string, string>();
      const docs = seed as any[];
      for (let i = 0; i < docs.length; i++) {
        setMsg(`Adding ${i + 1} of ${docs.length}: ${docs[i].title || docs[i].siteName || docs[i].heading || docs[i]._type}…`);
        const doc = await resolveAssets(docs[i], client, cache);
        await client.createOrReplace(doc);
      }
      setState('done');
      setMsg('All done! Click "Homepage" in the left menu to see your content.');
    } catch (e: any) {
      setState('error');
      setMsg(e?.message || String(e));
    }
  };

  const [vState, setVState] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [vMsg, setVMsg] = useState('');
  const addVideos = async () => {
    setVState('running');
    try {
      const docs = videos as any[];
      for (let i = 0; i < docs.length; i++) {
        setVMsg(`Adding ${i + 1} of ${docs.length}…`);
        await client.createOrReplace(docs[i]);
      }
      setVState('done');
      setVMsg(`Added ${docs.filter((d) => d._type === 'video').length} videos. Open "Videos" in the left menu.`);
    } catch (e: any) {
      setVState('error');
      setVMsg(e?.message || String(e));
    }
  };

  return (
    <Card padding={5} height="fill" overflow="auto">
      <Box style={{ maxWidth: 560, margin: '0 auto' }}>
        <Stack space={4}>
          <Heading as="h1" size={3}>Load the starting content</Heading>
          <Text size={2} muted>
            One click fills this dashboard with all the text, pages, videos, photos and blog posts your website currently shows, so you can edit them.
            This only needs to be done once. Warning: it resets the Homepage, About, Services, Contact and Site settings to the starting text.
          </Text>
          <Flex align="center" gap={3}>
            <Button icon={DownloadIcon} text={state === 'done' ? 'Loaded' : 'Load starting content'} tone="primary" disabled={state === 'running' || state === 'done'} onClick={run} />
            {state === 'running' && <Spinner />}
          </Flex>
          {msg && <Card padding={3} radius={2} tone={state === 'error' ? 'critical' : state === 'done' ? 'positive' : 'default'}><Text size={1}>{msg}</Text></Card>}
          <Heading as="h2" size={2}>Add your videos</Heading>
          <Text size={2} muted>Adds your 19 YouTube and Gumlet videos (with clients and categories). Safe to click again, it never creates duplicates.</Text>
          <Flex align="center" gap={3}>
            <Button icon={DownloadIcon} text={vState === 'done' ? 'Added' : 'Add my videos'} tone="primary" disabled={vState === 'running' || vState === 'done'} onClick={addVideos} />
            {vState === 'running' && <Spinner />}
          </Flex>
          {vMsg && <Card padding={3} radius={2} tone={vState === 'error' ? 'critical' : vState === 'done' ? 'positive' : 'default'}><Text size={1}>{vMsg}</Text></Card>}
        </Stack>
      </Box>
    </Card>
  );
}

export const loadContentTool = { name: 'load-content', title: 'Load starting content', icon: DownloadIcon, component: LoadContent };
