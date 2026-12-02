"""
Builds the data bundle for MegaMek's Universe Explorer from a checkout of MegaMek/mm-data.

It reads every file in data/universe/factions, data/universe/commands and data/universe/factionDiplomacy, plus
data/universe/eras.xml, and writes them into one gzipped JSON file, with every key kept as the file has it. It also copies the faction
logos and the era badges, which are small. Camo patterns are not copied: the bundle lists their file names, and
the page loads the pictures from mm-data when a faction's camo strip is opened.

Usage:
    python build_universe_data.py <mm-data checkout> <output folder> [<mm-data commit>]

The output folder gets universe.json.gz, logos/ and eras/. A file is only rewritten when its content
changed, so a run on unchanged data changes nothing. The script prints "changed=true" or "changed=false" on
its last line.

Every value is read as text, exactly as written. YAML would otherwise turn a faction code such as NO or ON
into true or false, and a date into a date object.
"""
import gzip
import json
import os
import shutil
import sys
import xml.etree.ElementTree as ElementTree

import yaml

FOLDERS = {
    "factions": "data/universe/factions",
    "commands": "data/universe/commands",
    "diplomacy": "data/universe/factionDiplomacy",
}
LOGO_FOLDER = "data/images/universe/factions"
ERA_BADGE_FOLDER = "data/images/universe"
ERA_BADGE_PREFIX = "era_"
CAMO_FOLDER = "data/images/camo"
ERAS_FILE = "data/universe/eras.xml"
IMAGE_TYPES = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp")
# What changes on every run even when the data does not; left out when comparing two bundles
STAMP_KEY = "source"


def read_yaml_as_text(path):
    """One YAML file as plain lists, maps and strings. BaseLoader reads every scalar as text."""
    with open(path, encoding="utf-8") as stream:
        return yaml.load(stream, Loader=yaml.BaseLoader)


def read_folder(mm_data, folder):
    """Every .yml file of a folder, sorted by name, as {"file": path inside mm-data, "data": its content}."""
    entries = []
    full_folder = os.path.join(mm_data, folder)
    for name in sorted(os.listdir(full_folder)):
        if not name.lower().endswith((".yml", ".yaml")):
            continue
        data = read_yaml_as_text(os.path.join(full_folder, name))
        if data is None:
            data = {}
        entries.append({"file": f"{folder}/{name}", "data": data})
    return entries


def image_names(mm_data, folder, prefix=""):
    full_folder = os.path.join(mm_data, folder)
    names = []
    for name in sorted(os.listdir(full_folder)):
        is_file = os.path.isfile(os.path.join(full_folder, name))
        if is_file and name.lower().endswith(IMAGE_TYPES) and name.startswith(prefix):
            names.append(name)
    return names


def read_eras(mm_data):
    """The game's eras in file order, each as its tags and their text. A tag used more than once becomes a list."""
    eras = []
    for era_node in ElementTree.parse(os.path.join(mm_data, ERAS_FILE)).getroot().iter("era"):
        era = {}
        for child in era_node:
            text = (child.text or "").strip()
            if child.tag in era:
                if not isinstance(era[child.tag], list):
                    era[child.tag] = [era[child.tag]]
                era[child.tag].append(text)
            else:
                era[child.tag] = text
        eras.append(era)
    return eras


def camo_paths(mm_data):
    """Every camo picture, as its path inside the camo folder with forward slashes, sorted."""
    full_folder = os.path.join(mm_data, CAMO_FOLDER)
    paths = []
    for folder, _subfolders, names in os.walk(full_folder):
        for name in names:
            if name.lower().endswith(IMAGE_TYPES):
                relative = os.path.relpath(os.path.join(folder, name), full_folder)
                paths.append(relative.replace(os.sep, "/"))
    return sorted(paths)


def read_bytes(path):
    with open(path, "rb") as stream:
        return stream.read()


def sync_images(mm_data, source_folder, names, target_folder):
    """Makes the target folder hold exactly the named images. Returns whether anything changed."""
    os.makedirs(target_folder, exist_ok=True)
    changed = False
    for name in names:
        source = os.path.join(mm_data, source_folder, name)
        target = os.path.join(target_folder, name)
        if not os.path.exists(target) or read_bytes(source) != read_bytes(target):
            shutil.copyfile(source, target)
            changed = True
    for name in os.listdir(target_folder):
        if name not in names:
            os.remove(os.path.join(target_folder, name))
            changed = True
    return changed


def without_stamp(bundle):
    return {key: value for key, value in bundle.items() if key != STAMP_KEY}


def read_bundle(path):
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        return json.load(stream)


def write_bundle(path, bundle):
    """Writes the bundle with a fixed timestamp in the gzip header, so equal content gives equal bytes."""
    text = json.dumps(bundle, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
    with open(path, "wb") as raw:
        with gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0) as stream:
            stream.write(text.encode("utf-8"))


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    mm_data = sys.argv[1]
    output = sys.argv[2]
    commit = sys.argv[3] if len(sys.argv) > 3 else ""
    os.makedirs(output, exist_ok=True)

    logos = image_names(mm_data, LOGO_FOLDER)
    era_badges = image_names(mm_data, ERA_BADGE_FOLDER, ERA_BADGE_PREFIX)
    bundle = {
        "formatVersion": 1,
        STAMP_KEY: {"repository": "MegaMek/mm-data", "commit": commit},
        "folders": FOLDERS,
        "factions": read_folder(mm_data, FOLDERS["factions"]),
        "commands": read_folder(mm_data, FOLDERS["commands"]),
        "diplomacy": read_folder(mm_data, FOLDERS["diplomacy"]),
        "eras": {"file": ERAS_FILE, "list": read_eras(mm_data)},
        "images": {
            "logoFolder": LOGO_FOLDER, "logos": logos,
            "eraBadgeFolder": ERA_BADGE_FOLDER, "eraBadges": era_badges,
            "camoFolder": CAMO_FOLDER, "camos": camo_paths(mm_data),
        },
    }

    bundle_path = os.path.join(output, "universe.json.gz")
    data_changed = not os.path.exists(bundle_path) or without_stamp(read_bundle(bundle_path)) != without_stamp(bundle)
    if data_changed:
        write_bundle(bundle_path, bundle)
    logos_changed = sync_images(mm_data, LOGO_FOLDER, logos, os.path.join(output, "logos"))
    badges_changed = sync_images(mm_data, ERA_BADGE_FOLDER, era_badges, os.path.join(output, "eras"))

    print(f"factions: {len(bundle['factions'])}, commands: {len(bundle['commands'])}, "
          f"diplomacy files: {len(bundle['diplomacy'])}, logos: {len(logos)}, era badges: {len(era_badges)}, "
          f"camo names: {len(bundle['images']['camos'])}")
    print(f"data changed: {data_changed}, logos changed: {logos_changed}, era badges changed: {badges_changed}")
    print(f"changed={'true' if (data_changed or logos_changed or badges_changed) else 'false'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
