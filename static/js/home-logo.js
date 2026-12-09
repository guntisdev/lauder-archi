//new p5();
//var noise = new SimplexNoise();
var frame = 0;
var cols = 9;
var rows = 6;
var basePathCols = 5;
var width = 144;
var height = 90;
var step = width / (cols - 1) * 2;
var colStep = width / (cols - 1);
var rowStep = height / (rows - 1);
var yOffset = 5;
var xOffset = 78;
var basePath;
var targetPath;
var b1;
var b1Target;
var b2;
var b2Target;
var logo = new Group();
var hidden = new Group();
var gridTemplate = [
  [0, 0, 0, 1, 1, 1],
  [0, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 0],
  [1, 1, 1, 0, 0, 0]
];
var grid;
var basePathGrid = [];
var noiseOffset = 0;

var logoTxt;
var logoGraphic = new Layer();
//var logoTxt = importSVG('img/logo-txt.svg');

paper.project.importSVG("/img/logo-lauder-architects.svg", function(item) {
  logoTxt = item;
  logoTxt.position += [0, 120];
  logoTxt.fillColor = '#31302f';
});



function createGrid() {

  grid = new CompoundPath();
  for (i = 0; i < cols; i++) {

    for (j = 0; j < rows; j++) {
      var y = j * rowStep;
      var x = i * colStep;
      var point = new Point([x, y]);
      var pointPath = new Path({
        segments: [point, point]
      });
      grid.addChild(pointPath);
    }
  }
  for (a = 0; a < basePathCols; a++) {
    basePathGrid[a] = new CompoundPath();
    basePathGrid[a].addTo(hidden);
    for (b = 0; b < rows; b++) {


      if (gridTemplate[a][b] == 1) {
        var y2 = b * rowStep;
        var x2 = a * colStep * 2;
        var point2 = new Point([x2, y2]);

        var pointPath2 = new Path({
          segments: [point2, point2]
        });
        basePathGrid[a].addChild(pointPath2);

      }

    }

  }
  //grid.addTo(logo);
}

function createPath() {
  targetPath = new Path();
  var defaultY = [5,4,4,3,0]; // as in the actualy logo
  for (i = 0; i < basePathCols; i++) {
    var x = i * colStep * 2;
    var y = defaultY[i] * rowStep;
    targetPath.add([x, y]);
  }
  targetPath.addTo(hidden);
}

function updatePath() {
  for (i = 0; i < basePathCols; i++) {
    var x = i * colStep * 2 + xOffset;
    var minY = basePathGrid[i].lastChild.lastSegment.point.y + rowStep;
    var maxY = basePathGrid[i].firstChild.lastSegment.point.y - rowStep;
    var noiseY = map(noise(x, noiseOffset), 0, 1, minY, maxY);
    var noisePoint = new Point(x, noiseY);
    var nearestPoint = basePathGrid[i].getNearestPoint(noisePoint);
    targetPath.segments[i].point.y = nearestPoint.y;
    targetPath.segments[i].point.x = nearestPoint.x;
  }
}

function createBranches() {
  b1Target = new Path();
  b2Target = new Path();
  //branch 01
  var defaultX1 = [2,3,4]; // as in the actualy logo
  var defaultY1 = [4,3,3]; // as in the actualy logo
  for (i = 0; i < 3; i++) {
    var x = defaultX1[i] * colStep;
    var y = defaultY1[i] * rowStep;
    b1Target.add([x, y]);
  }
  //branch 02
  var defaultX2 = [6,7,8]; // as in the actualy logo
  var defaultY2 = [3,3,2]; // as in the actualy logo
  for (i = 0; i < 3; i++) {
    var x = defaultX2[i] * colStep;
    var y = defaultY2[i] * rowStep;
    b2Target.add([x, y]);
  }
  b1Target.addTo(hidden);
  b2Target.addTo(hidden);
}

function updateBranches(curBranch, attachPoint, n) {
  curBranch.firstSegment.point = targetPath.segments[attachPoint].point;
  var x2 = curBranch.segments[0].point.x + map(noise(500 + n, noiseOffset), 0, 1, -step, step);
  var y2 = curBranch.segments[0].point.y + map(noise(600 + n, noiseOffset), 0, 1, -step, step);
  var nearestPoint2 = grid.getNearestPoint([x2, y2]);
  curBranch.segments[1].point = nearestPoint2;
  var dir = curBranch.segments[1].point - curBranch.segments[0].point;
  dir.length = 1;
  dir.x = Math.round(dir.x);
  dir.y = Math.round(dir.y);


  if (dir == [-1, -1]) {
    //top left
    //noise
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, -step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, -step);
  }
  if (dir == [0, -1]) {
    //top
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, -step, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, -step);
  }
  if (dir == [1, -1]) {
    //top right
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, -step);
  }
  if (dir == [1, 0]) {
    //right
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, -step, step);
  }
  if (dir == [1, 1]) {
    //bottom right
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, step);
  }
  if (dir == [0, 1]) {
    //bottom

    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, -step, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, step);
  }
  if (dir == [-1, 1]) {
    //bottom left
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, -step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, 0, step);
  }
  if (dir == [-1, 0]) {
    //left
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, 0, -step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, -step, step);
  }
  if (dir == [0, 0]) {
    var x3 = curBranch.segments[1].point.x + map(noise(700 + n, noiseOffset), 0, 1, -step, step);
    var y3 = curBranch.segments[1].point.y + map(noise(800 + n, noiseOffset), 0, 1, -step, step);
  }
  var nearestPoint3 = grid.getNearestPoint([x3, y3]);
  curBranch.segments[2].point = nearestPoint3;
}

createGrid();
createPath();
createBranches();

hidden.addTo(logoGraphic);
basePath = new Path();
basePath.copyContent(targetPath);
basePath.addTo(logo);

b1 = new Path();
b1.copyContent(b1Target);
b1.addTo(logo);

b2 = new Path();
b2.copyContent(b2Target);
b2.addTo(logo);


logo.addTo(logoGraphic);
grid.addTo(logoGraphic);


/*for(i = 0; i < basePathGrid.length; i++){
    basePathGrid[i].strokeColor = 'red';
    basePathGrid[i].strokeWidth = 8;
    basePathGrid[i].strokeCap = 'round';
}*/
hidden.set({
  strokeWidth: 3,
  strokeCap: 'round',
  strokeColor: '#31302f',
  opacity: 0
  //visible: false
});
grid.set({
  strokeWidth: 3,
  strokeCap: 'round',
  strokeColor: '#31302f',
  opacity: 0.1
  //visible: false
});
logo.set({
  strokeWidth: 5.8,
  strokeCap: 'round',
  strokeJoin: 'round',
  strokeColor: '#31302f'
});

logoGraphic.position.x = view.center.x;
logoGraphic.position.y += yOffset;
//logo.fillColor = '#4a4845';


function mouseMoved() {
  noiseOffset += 0.01;
}

function onFrame() {
  frame += 1;
  //start animating after frame 50
  if(frame > 150){
    noiseOffset += 0.003;
    updatePath();
    updateBranches(b1Target, 1, 200);
    updateBranches(b2Target, 3, 400);
    basePath.interpolate(basePath, targetPath, 0.3);
    b1.interpolate(b1, b1Target, 0.3);
    b2.interpolate(b2, b2Target, 0.3);
  }

  
}

// function mouseClicked() {
//   //console.log('xx');
//   var url = "data:image/svg+xml;utf8," + encodeURIComponent(paper.project.exportSVG({
//     asString: true
//   }));
//   var link = document.createElement("a");
//   link.download = 'lauder-logo';
//   link.href = url;
//   link.click();
//
// }

//document.addEventListener('mousemove', mouseMoved, false);
//document.addEventListener('click', mouseClicked, false);

//debugger;

// UTILITIES

function random(min, max) {
	var rand = Math.random();

	if (typeof min === 'undefined') {
		return rand;
	} else if (typeof max === 'undefined') {
		if (min instanceof Array) {
			return min[Math.floor(rand * min.length)];
		} else {
			return rand * min;
		}
	} else {
		if (min > max) {
			var tmp = min;
			min = max;
			max = tmp;
		}
		return rand * (max - min) + min;
	}
};

function map(n,start1,stop1,start2,stop2,withinBounds) {
	var newval = (n - start1) / (stop1 - start1) * (stop2 - start2) + start2;
	if (!withinBounds) {
		return newval;
	}
	if (start2 < stop2) {
		return constrain(newval, start2, stop2);
	} else {
		return constrain(newval, stop2, start2);
	}
};


function constrain(n, low, high) {
	return Math.max(Math.min(n, high), low);
};

var PERLIN_YWRAPB = 4;
var PERLIN_YWRAP = 1 << PERLIN_YWRAPB;
var PERLIN_ZWRAPB = 8;
var PERLIN_ZWRAP = 1 << PERLIN_ZWRAPB;
var PERLIN_SIZE = 4095;
var perlin_octaves = 4; // default to medium smooth
var perlin_amp_falloff = 0.5; // 50% reduction/octave
var scaled_cosine = function scaled_cosine(i) {
  return 0.5 * (1 - Math.cos(i * Math.PI));
};
var perlin;
        

function noise(x) {
  var y = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
  var z = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
  if (perlin == null) {
    perlin = new Array(PERLIN_SIZE + 1);
    for (var i = 0; i < PERLIN_SIZE + 1; i++) {
      perlin[i] = Math.random();
    }
  }
  if (x < 0) {
    x = - x;
  }
  if (y < 0) {
    y = - y;
  }
  if (z < 0) {
    z = - z;
  }
  var xi = Math.floor(x),
  yi = Math.floor(y),
  zi = Math.floor(z);
  var xf = x - xi;
  var yf = y - yi;
  var zf = z - zi;
  var rxf,
  ryf;
  var r = 0;
  var ampl = 0.5;
  var n1,
  n2,
  n3;
  for (var o = 0; o < perlin_octaves; o++) {
    var of = xi + (yi << PERLIN_YWRAPB) + (zi << PERLIN_ZWRAPB);
    rxf = scaled_cosine(xf);
    ryf = scaled_cosine(yf);
    n1 = perlin[of & PERLIN_SIZE];
    n1 += rxf * (perlin[of + 1 & PERLIN_SIZE] - n1);
    n2 = perlin[of + PERLIN_YWRAP & PERLIN_SIZE];
    n2 += rxf * (perlin[of + PERLIN_YWRAP + 1 & PERLIN_SIZE] - n2);
    n1 += ryf * (n2 - n1);
    of += PERLIN_ZWRAP;
    n2 = perlin[of & PERLIN_SIZE];
    n2 += rxf * (perlin[of + 1 & PERLIN_SIZE] - n2);
    n3 = perlin[of + PERLIN_YWRAP & PERLIN_SIZE];
    n3 += rxf * (perlin[of + PERLIN_YWRAP + 1 & PERLIN_SIZE] - n3);
    n2 += ryf * (n3 - n2);
    n1 += scaled_cosine(zf) * (n2 - n1);
    r += n1 * ampl;
    ampl *= perlin_amp_falloff;
    xi <<= 1;
    xf *= 2;
    yi <<= 1;
    yf *= 2;
    zi <<= 1;
    zf *= 2;
    if (xf >= 1) {
      xi++;
      xf--;
    }
    if (yf >= 1) {
      yi++;
      yf--;
    }
    if (zf >= 1) {
      zi++;
      zf--;
    }
  }
  return r;
};