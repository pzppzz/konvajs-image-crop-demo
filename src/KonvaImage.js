class KonvaImage extends Konva.Image {
	/**
	 * last size
	 * @private
	 * @type {{width: number, height: number}}
	 */
	_lastSize;
	/**
	 * last crop
	 * @private
	 * @type {{x: number, y: number, width: number, height: number}}
	 */
	_lastCrop;

	constructor(imageData) {
		super(imageData);
		this.draggable(true);
		this.cropWidth(imageData.image.width);
		this.cropHeight(imageData.image.height);
		this._lastCrop = this.crop();
	}
	/**
	 * before transform
	 */
	handleTransformStart() {
		this._lastSize = this.size();
		this._lastCrop = this.crop();
	}
	/**
	 * transforming
	 * @param {string} activeAnchor
	 */
	handleTransform(activeAnchor) {
		this.setAttrs({
			scaleX: 1,
			scaleY: 1,
			width: this.width() * this.scaleX(),
			height: this.height() * this.scaleY(),
		});
		this.handleCrop(this.size(), this._lastSize, this._lastCrop, activeAnchor);
	}
	/**
	 * after transform
	 */
	handleTransformEnd() {
		this._lastSize = null;
		this._lastCrop = null;
	}
	/**
	 * keep ratio when scaling
	 * @param {typeof this._lastSize} curSize
	 * @param {typeof this._lastSize} lastSize
	 * @param {typeof this._lastCrop} lastCrop
	 * @param {string} anchor
	 */
	handleCrop(curSize, lastSize, lastCrop, anchor) {
		const horizontal = anchor === "middle-left" || anchor === "middle-right";
		const vertical = anchor === "top-center" || anchor === "bottom-center";
		if ((!horizontal && !vertical) || curSize.width <= 0 || curSize.height <= 0) {
			return;
		}

		// Derive every frame from the crop at drag start, including direction changes.
		const { x, y, width, height } = lastCrop;
		const left = anchor === "middle-left";
		const top = anchor === "top-center";
		const availableWidth = left ? x + width : this.image().width - x;
		const availableHeight = top ? y + height : this.image().height - y;
		const ratio = Math.min(
			horizontal ? height / lastSize.height : width / lastSize.width,
			availableWidth / curSize.width,
			availableHeight / curSize.height
		);
		const cropWidth = curSize.width * ratio;
		const cropHeight = curSize.height * ratio;
		this.crop({
			x: left ? Math.max(0, x + width - cropWidth) : x,
			y: top ? Math.max(0, y + height - cropHeight) : y,
			width: cropWidth,
			height: cropHeight,
		});
	}
}
